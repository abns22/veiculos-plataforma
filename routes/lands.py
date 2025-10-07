from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from werkzeug.utils import secure_filename
from models import db, Land, Company
from sqlalchemy import func, or_, and_
from sqlalchemy.orm import joinedload
import os
import json
from datetime import datetime
from utils.completeness import calculate_land_completeness
from utils.smart_sorting import smart_sort_and_paginate

lands_bp = Blueprint('lands', __name__)

ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp', 'pdf', 'doc', 'docx'}

@lands_bp.route('/', methods=['GET'])
def get_lands():
    """Listar terrenos com filtros e ordenação por completude"""
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 12, type=int)
        
        # Filtros
        min_price = request.args.get('min_price', type=float)
        max_price = request.args.get('max_price', type=float)
        min_area = request.args.get('min_area', type=float)
        max_area = request.args.get('max_area', type=float)
        zoning = request.args.get('zoning')
        status = request.args.get('status', 'for_sale')
        
        # Query base com eager loading da empresa
        query = Land.query.options(joinedload(Land.company)).filter_by(is_active=True)
        
        # Aplicar filtros
        if min_price:
            query = query.filter(Land.price_total >= min_price)
        if max_price:
            query = query.filter(Land.price_total <= max_price)
        if min_area:
            query = query.filter(Land.total_area_sqm >= min_area)
        if max_area:
            query = query.filter(Land.total_area_sqm <= max_area)
        if zoning:
            query = query.filter(Land.zoning == zoning)
        if status != 'all':
            query = query.filter(Land.status == status)
        
        # Buscar todos os terrenos que atendem aos filtros
        lands = query.all()
        
        # Converter para dict
        lands_dict = []
        for land in lands:
            try:
                land_dict = land.to_dict()
                lands_dict.append(land_dict)
            except Exception as e:
                print(f"Erro ao processar terreno {land.id}: {e}")
                continue
        
        # Aplicar ordenação inteligente com rodízio diário
        result = smart_sort_and_paginate(
            ads=lands_dict,
            completeness_calculator=calculate_land_completeness,
            page=page,
            per_page=per_page
        )
        
        return jsonify({
            'lands': result['items'],
            'pagination': result['pagination']
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Erro interno do servidor'}), 500

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@lands_bp.route('/', methods=['POST'])
@jwt_required()
def create_land():
    """Criar novo terreno/lote"""
    try:
        identity = get_jwt_identity()
        if isinstance(identity, str) and identity.startswith('company_'):
            company_id = int(identity.split('_')[1])
        else:
            company_id = int(identity)
        company = Company.query.get(company_id)
        
        if not company:
            return jsonify({'error': 'Empresa não encontrada'}), 404
        
        data = request.form.to_dict()
        
        # Validações básicas - apenas campos essenciais obrigatórios
        if not data.get('title'):
            return jsonify({'error': 'Título é obrigatório'}), 400
        
        if not data.get('description'):
            return jsonify({'error': 'Descrição é obrigatória'}), 400
        
        # Verificar se há pelo menos uma imagem
        if 'images' not in request.files or not request.files.getlist('images'):
            return jsonify({'error': 'Pelo menos uma foto é obrigatória'}), 400
        
        # Criar terreno - apenas campos obrigatórios definidos, resto opcional
        land = Land(
            company_id=company_id,
            title=data['title'],
            description=data['description'],
            # Campos opcionais - só preenche se fornecidos
            total_area_sqm=float(data['total_area_sqm']) if data.get('total_area_sqm') and data['total_area_sqm'].strip() else None,
            front_m=float(data['front_m']) if data.get('front_m') and data['front_m'].strip() else None,
            back_m=float(data['back_m']) if data.get('back_m') and data['back_m'].strip() else None,
            zoning=data.get('zoning'),
            soil_type=data.get('soil_type'),
            has_water=data.get('has_water') == 'true',
            has_electricity=data.get('has_electricity') == 'true',
            has_sewage=data.get('has_sewage') == 'true',
            has_paving=data.get('has_paving') == 'true',
            has_sanitation=data.get('has_sanitation') == 'true',
            distances_notes=data.get('distances_notes'),
            iptu_estimated=float(data['iptu_estimated']) if data.get('iptu_estimated') and data['iptu_estimated'].strip() else None,
            price_total=float(data['price_total']) if data.get('price_total') and data['price_total'].strip() else None,
            price_per_sqm=float(data['price_per_sqm']) if data.get('price_per_sqm') and data['price_per_sqm'].strip() else None,
            status=data.get('status', 'for_sale'),
            financing_available=data.get('financing_available') == 'true',
            financing_details=data.get('financing_details'),
            is_featured=data.get('is_featured') == 'true',
            is_active=data.get('is_active', 'true') == 'true'
        )
        
        db.session.add(land)
        db.session.flush()  # Para obter o ID
        
        # Processar imagens
        images = []
        if 'images' in request.files:
            land_dir = os.path.join(current_app.config['UPLOAD_FOLDER'], 'lands', str(land.id))
            os.makedirs(land_dir, exist_ok=True)
            
            for i, file in enumerate(request.files.getlist('images')):
                if file and allowed_file(file.filename):
                    filename = secure_filename(f"{i+1}_{file.filename}")
                    file_path = os.path.join(land_dir, filename)
                    file.save(file_path)
                    images.append(f"lands/{land.id}/{filename}")
        
        land.set_images(images)
        
        # Processar descrição de documentos (apenas texto)
        documents_description = data.get('documents_description', '')
        if documents_description:
            land.set_documents([documents_description])  # Usar método set_documents
        
        db.session.commit()
        
        return jsonify({
            'message': 'Terreno criado com sucesso',
            'land': land.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        print(f"Erro ao criar terreno: {str(e)}")  # Debug
        return jsonify({'error': f'Erro interno do servidor: {str(e)}'}), 500

@lands_bp.route('/<int:land_id>', methods=['GET'])
def get_land(land_id):
    """Obter detalhes de um terreno"""
    try:
        land = Land.query.options(joinedload(Land.company)).get_or_404(land_id)
        
        if not land.is_active:
            return jsonify({'error': 'Terreno não encontrado'}), 404
        
        # Incrementar visualizações
        land.add_view()
        db.session.commit()
        
        return jsonify({'land': land.to_dict()}), 200
        
    except Exception as e:
        return jsonify({'error': 'Erro interno do servidor'}), 500

@lands_bp.route('/<int:land_id>', methods=['PUT'])
@jwt_required()
def update_land(land_id):
    """Atualizar terreno"""
    try:
        identity = get_jwt_identity()
        if isinstance(identity, str) and identity.startswith('company_'):
            company_id = int(identity.split('_')[1])
        else:
            company_id = int(identity)
        land = Land.query.filter_by(id=land_id, company_id=company_id).first()
        
        if not land:
            return jsonify({'error': 'Terreno não encontrado'}), 404
        
        data = request.form.to_dict()
        
        # Atualizar campos
        if 'title' in data:
            land.title = data['title']
        if 'description' in data:
            land.description = data['description']
        if 'total_area_sqm' in data:
            land.total_area_sqm = float(data['total_area_sqm'])
        if 'front_m' in data and data['front_m']:
            land.front_m = float(data['front_m'])
        if 'back_m' in data and data['back_m']:
            land.back_m = float(data['back_m'])
        if 'zoning' in data:
            land.zoning = data['zoning']
        if 'soil_type' in data:
            land.soil_type = data['soil_type']
        if 'has_water' in data:
            land.has_water = data['has_water'] == 'true'
        if 'has_electricity' in data:
            land.has_electricity = data['has_electricity'] == 'true'
        if 'has_sewage' in data:
            land.has_sewage = data['has_sewage'] == 'true'
        if 'has_paving' in data:
            land.has_paving = data['has_paving'] == 'true'
        if 'has_sanitation' in data:
            land.has_sanitation = data['has_sanitation'] == 'true'
        if 'distances_notes' in data:
            land.distances_notes = data['distances_notes']
        if 'iptu_estimated' in data and data['iptu_estimated']:
            land.iptu_estimated = float(data['iptu_estimated'])
        if 'price_total' in data:
            land.price_total = float(data['price_total'])
        if 'price_per_sqm' in data and data['price_per_sqm']:
            land.price_per_sqm = float(data['price_per_sqm'])
        if 'status' in data:
            land.status = data['status']
        if 'financing_available' in data:
            land.financing_available = data['financing_available'] == 'true'
        if 'financing_details' in data:
            land.financing_details = data['financing_details']
        if 'is_featured' in data:
            land.is_featured = data['is_featured'] == 'true'
        if 'is_active' in data:
            land.is_active = data['is_active'] == 'true'
        
        # Processar novas imagens
        if 'images' in request.files:
            land_dir = os.path.join(current_app.config['UPLOAD_FOLDER'], 'lands', str(land.id))
            os.makedirs(land_dir, exist_ok=True)
            
            new_images = land.get_images()
            for i, file in enumerate(request.files.getlist('images')):
                if file and allowed_file(file.filename):
                    filename = secure_filename(f"{len(new_images)+i+1}_{file.filename}")
                    file_path = os.path.join(land_dir, filename)
                    file.save(file_path)
                    new_images.append(f"lands/{land.id}/{filename}")
            
            land.set_images(new_images)
        
        # Processar novos documentos
        if 'documents' in request.files:
            land_dir = os.path.join(current_app.config['UPLOAD_FOLDER'], 'lands', str(land.id))
            os.makedirs(land_dir, exist_ok=True)
            
            new_documents = land.get_documents()
            for i, file in enumerate(request.files.getlist('documents')):
                if file and allowed_file(file.filename):
                    filename = secure_filename(f"doc_{len(new_documents)+i+1}_{file.filename}")
                    file_path = os.path.join(land_dir, filename)
                    file.save(file_path)
                    new_documents.append(f"lands/{land.id}/{filename}")
            
            land.set_documents(new_documents)
        
        land.updated_at = datetime.utcnow()
        db.session.commit()
        
        return jsonify({
            'message': 'Terreno atualizado com sucesso',
            'land': land.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Erro interno do servidor'}), 500

@lands_bp.route('/<int:land_id>', methods=['DELETE'])
@jwt_required()
def delete_land(land_id):
    """Deletar terreno"""
    try:
        identity = get_jwt_identity()
        if isinstance(identity, str) and identity.startswith('company_'):
            company_id = int(identity.split('_')[1])
        else:
            company_id = int(identity)
        land = Land.query.filter_by(id=land_id, company_id=company_id).first()
        
        if not land:
            return jsonify({'error': 'Terreno não encontrado'}), 404
        
        db.session.delete(land)
        db.session.commit()
        
        return jsonify({'message': 'Terreno deletado com sucesso'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Erro interno do servidor'}), 500

@lands_bp.route('/<int:land_id>/whatsapp', methods=['POST'])
def increment_whatsapp_contact(land_id):
    """Incrementar contador de contatos via WhatsApp para um terreno"""
    try:
        land = Land.query.get_or_404(land_id)
        land.whatsapp_contact_count += 1
        db.session.commit()
        return jsonify({
            'message': 'Contador de WhatsApp incrementado com sucesso',
            'whatsapp_contact_count': land.whatsapp_contact_count
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Erro interno do servidor'}), 500

@lands_bp.route('/company/<int:company_id>', methods=['GET'])
def get_company_lands(company_id):
    """Obter terrenos de uma empresa"""
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 12, type=int)
        status = request.args.get('status', 'all')  # all, active, inactive
        sort_by = request.args.get('sort_by', 'created_at')
        sort_order = request.args.get('sort_order', 'desc')
        has_whatsapp = request.args.get('has_whatsapp', 'all')  # all, with, without
        
        # Query base
        query = Land.query.filter_by(company_id=company_id)
        
        # Filtro de status
        if status == 'active':
            query = query.filter_by(is_active=True)
        elif status == 'inactive':
            query = query.filter_by(is_active=False)
        
        # Filtro de WhatsApp
        if has_whatsapp == 'with':
            query = query.filter(Land.whatsapp_contact_count > 0)
        elif has_whatsapp == 'without':
            query = query.filter(Land.whatsapp_contact_count == 0)
        
        # Ordenação
        if sort_by == 'price':
            order_column = Land.price_total
        elif sort_by == 'views':
            order_column = Land.views_count
        elif sort_by == 'whatsapp':
            order_column = Land.whatsapp_contact_count
        else:
            order_column = Land.created_at
        
        if sort_order == 'asc':
            query = query.order_by(order_column.asc())
        else:
            query = query.order_by(order_column.desc())
        
        # Paginação
        lands = query.paginate(
            page=page, per_page=per_page, error_out=False
        )
        
        return jsonify({
            'lands': [land.to_dict() for land in lands.items],
            'pagination': {
                'page': page,
                'per_page': per_page,
                'total': lands.total,
                'pages': lands.pages,
                'has_next': lands.has_next,
                'has_prev': lands.has_prev
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Erro interno do servidor'}), 500
