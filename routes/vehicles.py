from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity, get_jwt
from models import db, Vehicle, Company, Contact
from werkzeug.utils import secure_filename
import os
import json
from datetime import datetime
from utils.completeness import calculate_vehicle_completeness
from utils.smart_sorting import smart_sort_and_paginate

vehicles_bp = Blueprint('vehicles', __name__)

ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp'}
MAX_IMAGES = 10

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def save_vehicle_images(files, vehicle_id):
    """Salva as imagens do veículo e retorna as URLs"""
    if not files:
        return []
    
    image_urls = []
    upload_folder = os.path.join(current_app.config['UPLOAD_FOLDER'], 'vehicles', str(vehicle_id))
    os.makedirs(upload_folder, exist_ok=True)
    
    for i, file in enumerate(files[:MAX_IMAGES]):
        if file and allowed_file(file.filename):
            filename = secure_filename(f"{i+1}_{file.filename}")
            filepath = os.path.join(upload_folder, filename)
            file.save(filepath)
            # Em produção, aqui você faria upload para S3 e retornaria a URL
            image_urls.append(f"/uploads/vehicles/{vehicle_id}/{filename}")
    
    return image_urls

@vehicles_bp.route('/', methods=['GET'])
def get_vehicles():
    """Listar veículos com filtros e paginação"""
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 12, type=int)
        
        # Filtros
        brand = request.args.get('brand')
        model = request.args.get('model')
        year_min = request.args.get('year_min', type=int)
        year_max = request.args.get('year_max', type=int)
        price_min = request.args.get('price_min', type=float)
        price_max = request.args.get('price_max', type=float)
        fuel_type = request.args.get('fuel_type')
        transmission = request.args.get('transmission')
        city = request.args.get('city')
        state = request.args.get('state')
        search = request.args.get('search')
        featured = request.args.get('featured', type=bool)
        
        # Query base
        query = Vehicle.query.filter_by(is_active=True)
        
        # Aplicar filtros
        if brand:
            query = query.filter(Vehicle.brand.ilike(f'%{brand}%'))
        if model:
            query = query.filter(Vehicle.model.ilike(f'%{model}%'))
        if year_min:
            query = query.filter(Vehicle.year >= year_min)
        if year_max:
            query = query.filter(Vehicle.year <= year_max)
        if price_min:
            query = query.filter(Vehicle.price >= price_min)
        if price_max:
            query = query.filter(Vehicle.price <= price_max)
        if fuel_type:
            query = query.filter(Vehicle.fuel_type == fuel_type)
        if transmission:
            query = query.filter(Vehicle.transmission == transmission)
        if city:
            query = query.join(Company).filter(Company.city.ilike(f'%{city}%'))
        if state:
            query = query.join(Company).filter(Company.state == state)
        if search:
            query = query.filter(
                db.or_(
                    Vehicle.title.ilike(f'%{search}%'),
                    Vehicle.description.ilike(f'%{search}%'),
                    Vehicle.brand.ilike(f'%{search}%'),
                    Vehicle.model.ilike(f'%{search}%')
                )
            )
        if featured is not None:
            query = query.filter(Vehicle.is_featured == featured)
        
        # Buscar todos os veículos que atendem aos filtros
        vehicles = query.all()
        
        # Converter para dict
        vehicles_dict = [vehicle.to_dict() for vehicle in vehicles]
        
        # Aplicar ordenação inteligente com rodízio diário
        result = smart_sort_and_paginate(
            ads=vehicles_dict,
            completeness_calculator=calculate_vehicle_completeness,
            page=page,
            per_page=per_page
        )
        
        return jsonify({
            'vehicles': result['items'],
            'pagination': result['pagination']
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Erro interno do servidor'}), 500

@vehicles_bp.route('/user', methods=['GET'])
@jwt_required()
def get_user_vehicles():
    """Listar veículos do usuário autenticado com filtros e paginação"""
    try:
        # Verificar identidade do usuário
        identity = get_jwt_identity()
        jwt_data = get_jwt()
        user_type = jwt_data.get('type', 'user')
        
        # Processar identity baseado no novo formato
        if isinstance(identity, str):
            if identity.startswith('company_'):
                user_id = int(identity.split('_')[1])
                user_type = 'company'
            elif identity.startswith('user_'):
                user_id = int(identity.split('_')[1])
                user_type = 'user'
            else:
                # Fallback para formato antigo
                user_id = int(identity)
        else:
            user_id = int(identity)
        
        if user_type != 'user':
            return jsonify({'error': 'Acesso não autorizado'}), 403
        
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 10, type=int)
        status = request.args.get('status', 'active')
        
        # Query base
        query = Vehicle.query.filter_by(user_id=user_id)
        
        # Filtrar por status
        if status == 'active':
            query = query.filter_by(is_active=True)
        elif status == 'inactive':
            # Para veículos inativos, não mostrar os deletados pelo usuário atual
            query = query.filter_by(is_active=False)
            if user_type == 'company':
                query = query.filter(Vehicle.deleted_by != company_id)
            else:
                query = query.filter(Vehicle.deleted_by != user_id)
        
        # Ordenação por data de criação (mais recentes primeiro)
        query = query.order_by(Vehicle.created_at.desc())
        
        # Paginação
        vehicles_pagination = query.paginate(
            page=page, per_page=per_page, error_out=False
        )
        
        vehicles = [vehicle.to_dict() for vehicle in vehicles_pagination.items]
        
        return jsonify({
            'vehicles': vehicles,
            'pagination': {
                'total_items': vehicles_pagination.total,
                'total_pages': vehicles_pagination.pages,
                'current_page': page,
                'per_page': per_page
            }
        }), 200
    
    except Exception as e:
        current_app.logger.error(f'Erro ao listar veículos do usuário: {str(e)}')
        return jsonify({'error': 'Erro ao listar veículos'}), 500

@vehicles_bp.route('/<int:vehicle_id>', methods=['GET'])
def get_vehicle(vehicle_id):
    """Obter detalhes de um veículo específico"""
    try:
        vehicle = Vehicle.query.get_or_404(vehicle_id)
        
        if not vehicle.is_active:
            return jsonify({'error': 'Veículo não encontrado'}), 404
        
        # Incrementar contador de visualizações
        vehicle.add_view()
        db.session.commit()
        
        return jsonify(vehicle.to_dict()), 200
        
    except Exception as e:
        return jsonify({'error': 'Erro interno do servidor'}), 500

@vehicles_bp.route('/<int:vehicle_id>/whatsapp', methods=['POST'])
def whatsapp_click(vehicle_id):
    """Incrementa o contador de cliques no WhatsApp para o veículo"""
    try:
        vehicle = Vehicle.query.get_or_404(vehicle_id)
        if not vehicle.is_active:
            return jsonify({'error': 'Veículo inativo'}), 400
        if vehicle.whatsapp_contact_count is None:
            vehicle.whatsapp_contact_count = 0
        vehicle.whatsapp_contact_count += 1
        db.session.commit()
        return jsonify({'message': 'Contabilizado', 'whatsapp_contact_count': vehicle.whatsapp_contact_count}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Erro interno do servidor'}), 500

@vehicles_bp.route('/', methods=['POST'])
@jwt_required()
def create_vehicle():
    """Criar novo veículo (empresas e usuários comuns)"""
    try:
        # Obter dados do JWT de forma simplificada
        try:
            identity = get_jwt_identity()
            jwt_data = get_jwt()
            user_type = jwt_data.get('type', 'user')
            
            current_app.logger.info(f"Identity: {identity}")
            current_app.logger.info(f"Type: {user_type}")
            
            # Processar identity baseado no novo formato
            if isinstance(identity, str):
                if identity.startswith('company_'):
                    identity_id = int(identity.split('_')[1])
                    user_type = 'company'
                elif identity.startswith('user_'):
                    identity_id = int(identity.split('_')[1])
                    user_type = 'user'
                else:
                    # Fallback para formato antigo
                    identity_id = int(identity)
            else:
                identity_id = int(identity)
            
        except Exception as e:
            current_app.logger.error(f"Erro ao obter dados do JWT: {e}")
            return jsonify({'error': 'Erro de autenticação'}), 401
        
        # Verificar se é empresa ou usuário
        if user_type == 'company':
            # Caso seja empresa
            company_id = identity_id
            company = Company.query.get(company_id)
            
            if not company:
                return jsonify({'error': 'Empresa não encontrada'}), 404
            
            # Verificar limite de veículos do plano
            current_vehicles = Vehicle.query.filter_by(company_id=company_id, is_active=True).count()
            if company.plan and current_vehicles >= company.plan.vehicle_limit:
                return jsonify({'error': 'Limite de veículos do plano atingido'}), 400
                
            user_id = None
        else:
            # Caso seja usuário comum
            user_id = identity_id
            company_id = None
        
        # Obter dados do formulário (FormData)
        data = request.form.to_dict()
        
        # Validações obrigatórias
        required_fields = ['title', 'brand', 'model', 'year', 'price']
        for field in required_fields:
            if not data.get(field) or data.get(field).strip() == '':
                return jsonify({'error': f'{field} é obrigatório'}), 400
        
        # Converter tipos de dados
        try:
            year = int(data['year'])
            price = float(data['price'])
            mileage = int(data['mileage']) if data.get('mileage') else None
            doors = int(data['doors']) if data.get('doors') else None
            is_featured = data.get('is_featured') == 'true' and company_id is not None  # Apenas empresas podem ter veículos destacados
        except (ValueError, TypeError):
            return jsonify({'error': 'Dados inválidos'}), 400
        
        # Criar veículo
        vehicle = Vehicle(
            company_id=company_id,
            user_id=user_id,
            title=data['title'],
            description=data.get('description'),
            vehicle_type=data.get('vehicle_type', 'car'),
            brand=data['brand'],
            model=data['model'],
            year=year,
            mileage=mileage,
            fuel_type=data.get('fuel_type'),
            transmission=data.get('transmission'),
            color=data.get('color'),
            doors=doors,
            price=price,
            is_featured=is_featured
        )
        
        db.session.add(vehicle)
        db.session.flush()  # Para obter o ID
        
        # Processar imagens se fornecidas
        if 'images' in request.files:
            files = request.files.getlist('images')
            if files and files[0].filename:  # Se há arquivos válidos
                image_urls = save_vehicle_images(files, vehicle.id)
                vehicle.set_images(image_urls)
        
        db.session.commit()
        
        return jsonify({
            'message': 'Veículo criado com sucesso',
            'vehicle': vehicle.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        import traceback
        tb = traceback.format_exc()
        current_app.logger.error(f'Erro ao criar veículo: {str(e)}')
        current_app.logger.error(f'Traceback completo: {tb}')
        return jsonify({'error': f'Erro interno do servidor: {str(e)}'}), 500

@vehicles_bp.route('/<int:vehicle_id>', methods=['PUT'])
@jwt_required()
def update_vehicle(vehicle_id):
    """Atualizar veículo (empresa proprietária ou usuário proprietário)"""
    try:
        identity = get_jwt_identity()
        jwt_data = get_jwt()
        user_type = jwt_data.get('type', 'user')
        
        # Processar identity baseado no novo formato
        if isinstance(identity, str):
            if identity.startswith('company_'):
                identity_id = int(identity.split('_')[1])
                user_type = 'company'
            elif identity.startswith('user_'):
                identity_id = int(identity.split('_')[1])
                user_type = 'user'
            else:
                # Fallback para formato antigo
                identity_id = int(identity)
        else:
            identity_id = int(identity)
        vehicle = Vehicle.query.get_or_404(vehicle_id)
        
        # Verificar se é empresa ou usuário
        if user_type == 'company':
            # Caso seja empresa
            company_id = identity_id
            if vehicle.company_id != company_id:
                return jsonify({'error': 'Acesso negado'}), 403
        else:
            # Caso seja usuário comum
            user_id = identity_id
            if vehicle.user_id != user_id:
                return jsonify({'error': 'Acesso negado'}), 403
        
        # Obter dados do formulário (FormData)
        data = request.form
        
        # Atualizar campos
        if 'title' in data:
            vehicle.title = data['title']
        if 'description' in data:
            vehicle.description = data['description']
        if 'brand' in data:
            vehicle.brand = data['brand']
        if 'model' in data:
            vehicle.model = data['model']
        if 'year' in data and data['year']:
            try:
                vehicle.year = int(data['year'])
            except (ValueError, TypeError):
                return jsonify({'error': 'Ano inválido'}), 400
        if 'mileage' in data and data['mileage']:
            try:
                vehicle.mileage = int(data['mileage'])
            except (ValueError, TypeError):
                return jsonify({'error': 'Quilometragem inválida'}), 400
        if 'fuel_type' in data:
            vehicle.fuel_type = data['fuel_type']
        if 'transmission' in data:
            vehicle.transmission = data['transmission']
        if 'color' in data:
            vehicle.color = data['color']
        if 'doors' in data and data['doors']:
            try:
                vehicle.doors = int(data['doors'])
            except (ValueError, TypeError):
                return jsonify({'error': 'Número de portas inválido'}), 400
        if 'price' in data and data['price']:
            try:
                vehicle.price = float(data['price'])
            except (ValueError, TypeError):
                return jsonify({'error': 'Preço inválido'}), 400
        if 'is_featured' in data:
            vehicle.is_featured = data['is_featured'] == 'true'
        if 'is_active' in data:
            vehicle.is_active = data['is_active'] == 'true'
        
        vehicle.updated_at = datetime.utcnow()
        
        # Processar imagens existentes e novas
        existing_images = request.form.getlist('existing_images')
        if 'images_order[]' in request.form:
            # Lógica de atualização de imagens aprimorada
            images_order = request.form.getlist('images_order[]')
            
            new_image_urls = []
            if 'images' in request.files:
                files = request.files.getlist('images')
                if files and files[0].filename:
                    new_image_urls = save_vehicle_images(files, vehicle.id)
            
            final_images = images_order + new_image_urls
            
            images_to_delete = request.form.getlist('images_to_delete[]')
            if images_to_delete:
                for image_url in images_to_delete:
                    try:
                        # Constrói o caminho absoluto para o arquivo e o remove
                        os.remove(os.path.join(current_app.root_path, '..', image_url.lstrip('/')))
                    except (OSError, KeyError):
                        pass
                final_images = [img for img in final_images if img not in images_to_delete]
            vehicle.set_images(final_images[:MAX_IMAGES])
        
        db.session.commit()
        
        return jsonify({
            'message': 'Veículo atualizado com sucesso',
            'vehicle': vehicle.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Erro interno do servidor'}), 500

@vehicles_bp.route('/<int:vehicle_id>', methods=['DELETE'])
@jwt_required()
def delete_vehicle(vehicle_id):
    """Deletar veículo (empresa proprietária ou usuário proprietário)"""
    try:
        identity = get_jwt_identity()
        jwt_data = get_jwt()
        user_type = jwt_data.get('type', 'user')
        
        # Processar identity baseado no novo formato
        if isinstance(identity, str):
            if identity.startswith('company_'):
                identity_id = int(identity.split('_')[1])
                user_type = 'company'
            elif identity.startswith('user_'):
                identity_id = int(identity.split('_')[1])
                user_type = 'user'
            else:
                # Fallback para formato antigo
                identity_id = int(identity)
        else:
            identity_id = int(identity)
        
        vehicle = Vehicle.query.get_or_404(vehicle_id)
        
        # Verificar se é empresa ou usuário
        if user_type == 'company':
            # Caso seja empresa
            company_id = identity_id
            if vehicle.company_id != company_id:
                return jsonify({'error': 'Acesso negado'}), 403
        else:
            # Caso seja usuário comum
            user_id = identity_id
            if vehicle.user_id != user_id:
                return jsonify({'error': 'Acesso negado'}), 403
        
        # Marcar como deletado pelo usuário atual
        vehicle.deleted_by = identity_id
        vehicle.is_active = False
        db.session.commit()
        
        return jsonify({'message': 'Veículo removido com sucesso'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Erro interno do servidor'}), 500

@vehicles_bp.route('/<int:vehicle_id>/contact', methods=['POST'])
def contact_vehicle(vehicle_id):
    """Enviar contato sobre um veículo"""
    try:
        vehicle = Vehicle.query.get_or_404(vehicle_id)
        
        if not vehicle.is_active:
            return jsonify({'error': 'Veículo não encontrado'}), 404
        
        data = request.get_json()
        
        # Validações
        if not data.get('name') or not data.get('email'):
            return jsonify({'error': 'Nome e email são obrigatórios'}), 400
        
        # Criar contato
        contact = Contact(
            vehicle_id=vehicle_id,
            company_id=vehicle.company_id if vehicle.company_id else None,
            user_id=vehicle.user_id if vehicle.user_id else None,
            name=data['name'],
            email=data['email'],
            phone=data.get('phone'),
            message=data.get('message'),
            contact_type=data.get('contact_type', 'interest')
        )
        
        db.session.add(contact)
        db.session.commit()
        
        return jsonify({
            'message': 'Contato enviado com sucesso',
            'contact': contact.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Erro interno do servidor'}), 500
