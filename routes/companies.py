from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, Company, Vehicle, Contact
from datetime import datetime

companies_bp = Blueprint('companies', __name__)

@companies_bp.route('/', methods=['GET'])
def get_companies():
    """Listar empresas com filtros"""
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 12, type=int)
        city = request.args.get('city')
        state = request.args.get('state')
        search = request.args.get('search')
        verified = request.args.get('verified', type=bool)
        
        query = Company.query.filter_by(is_active=True)
        
        if city:
            query = query.filter(Company.city.ilike(f'%{city}%'))
        if state:
            query = query.filter(Company.state == state)
        if search:
            query = query.filter(
                db.or_(
                    Company.name.ilike(f'%{search}%'),
                    Company.description.ilike(f'%{search}%')
                )
            )
        if verified is not None:
            query = query.filter(Company.is_verified == verified)
        
        companies = query.paginate(
            page=page, per_page=per_page, error_out=False
        )
        
        return jsonify({
            'companies': [company.to_dict() for company in companies.items],
            'pagination': {
                'page': page,
                'per_page': per_page,
                'total': companies.total,
                'pages': companies.pages,
                'has_next': companies.has_next,
                'has_prev': companies.has_prev
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Erro interno do servidor'}), 500

@companies_bp.route('/<int:company_id>', methods=['GET'])
def get_company(company_id):
    """Obter detalhes de uma empresa"""
    try:
        company = Company.query.get_or_404(company_id)
        
        if not company.is_active:
            return jsonify({'error': 'Empresa não encontrada'}), 404
        
        return jsonify(company.to_dict()), 200
        
    except Exception as e:
        return jsonify({'error': 'Erro interno do servidor'}), 500

@companies_bp.route('/<int:company_id>/vehicles', methods=['GET'])
def get_company_vehicles(company_id):
    """Obter veículos de uma empresa
    Query params suportados:
    - status: all|active|inactive (default: active)
    - sort_by: created_at|price|year|views|whatsapp (default: created_at)
    - sort_order: asc|desc (default: desc)
    - has_whatsapp: all|with|without (default: all)
    - page, per_page
    """
    try:
        company = Company.query.get_or_404(company_id)
        
        if not company.is_active:
            return jsonify({'error': 'Empresa não encontrada'}), 404
        
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 12, type=int)
        status = request.args.get('status', 'active')
        sort_by = request.args.get('sort_by', 'created_at')
        sort_order = request.args.get('sort_order', 'desc')
        has_whatsapp = request.args.get('has_whatsapp', 'all')

        query = Vehicle.query.filter(Vehicle.company_id == company_id)
        
        # Verificar se o usuário está autenticado para filtrar veículos deletados
        try:
            from flask_jwt_extended import get_jwt_identity, get_jwt
            identity = get_jwt_identity()
            jwt_data = get_jwt()
            user_type = jwt_data.get('type', 'user')
            
            # Processar identity baseado no novo formato
            if isinstance(identity, str):
                if identity.startswith('company_'):
                    current_company_id = int(identity.split('_')[1])
                elif identity.startswith('user_'):
                    current_user_id = int(identity.split('_')[1])
                else:
                    # Fallback para formato antigo
                    current_company_id = int(identity)
            else:
                current_company_id = int(identity)
        except:
            # Se não estiver autenticado, não filtrar
            current_company_id = None
            current_user_id = None
            user_type = 'user'
        
        if status == 'inactive':
            query = query.filter(Vehicle.is_active == False)  # noqa: E712
            # Para veículos inativos, não mostrar os deletados pelo usuário atual
            if current_company_id and user_type == 'company':
                query = query.filter(Vehicle.deleted_by != current_company_id)
            elif current_user_id and user_type == 'user':
                query = query.filter(Vehicle.deleted_by != current_user_id)
        elif status == 'active':
            query = query.filter(Vehicle.is_active == True)  # noqa: E712
        # status == 'all' não filtra

        # Filtro por WhatsApp
        if has_whatsapp == 'with':
            query = query.filter(Vehicle.whatsapp_contact_count > 0)
        elif has_whatsapp == 'without':
            query = query.filter(db.or_(Vehicle.whatsapp_contact_count == 0, Vehicle.whatsapp_contact_count.is_(None)))

        # Ordenação
        sort_field = {
            'created_at': Vehicle.created_at,
            'price': Vehicle.price,
            'year': Vehicle.year,
            'views': Vehicle.views_count,
            'whatsapp': Vehicle.whatsapp_contact_count
        }.get(sort_by, Vehicle.created_at)

        if sort_order == 'asc':
            query = query.order_by(Vehicle.is_featured.desc(), sort_field.asc())
        else:
            query = query.order_by(Vehicle.is_featured.desc(), sort_field.desc())
        
        vehicles = query.paginate(
            page=page, per_page=per_page, error_out=False
        )
        
        return jsonify({
            'company': company.to_dict(),
            'vehicles': [vehicle.to_dict() for vehicle in vehicles.items],
            'pagination': {
                'page': page,
                'per_page': per_page,
                'total': vehicles.total,
                'pages': vehicles.pages,
                'has_next': vehicles.has_next,
                'has_prev': vehicles.has_prev
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Erro interno do servidor'}), 500

@companies_bp.route('/profile', methods=['GET'])
@jwt_required()
def get_company_profile():
    """Obter perfil da empresa logada"""
    try:
        identity = get_jwt_identity()
        if not isinstance(identity, str) or not identity.startswith('company_'):
            return jsonify({'error': 'Acesso negado. Apenas para empresas.'}), 403
        
        company_id = int(identity.split('_')[1])
        company = Company.query.get_or_404(company_id)
        
        return jsonify(company.to_dict()), 200
    except Exception as e:
        return jsonify({'error': 'Erro interno do servidor'}), 500

@companies_bp.route('/profile', methods=['PUT'])
@jwt_required()
def update_company_profile():
    """Atualizar perfil da empresa"""
    try:
        identity = get_jwt_identity()
        if not isinstance(identity, str) or not identity.startswith('company_'):
            return jsonify({'error': 'Acesso negado. Apenas para empresas.'}), 403
        
        company_id = int(identity.split('_')[1])
        company = Company.query.get_or_404(company_id)
        data = request.get_json()
        
        # Atualizar campos permitidos
        allowed_fields = [
            'name', 'phone', 'address', 'city', 'state', 'zip_code',
            'description', 'website', 'whatsapp', 'instagram', 'facebook'
        ]
        
        for field in allowed_fields:
            if field in data:
                setattr(company, field, data[field])
        
        company.updated_at = datetime.utcnow()
        db.session.commit()
        
        return jsonify({
            'message': 'Perfil atualizado com sucesso',
            'company': company.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Erro interno do servidor'}), 500

@companies_bp.route('/dashboard', methods=['GET'])
@jwt_required()
def get_company_dashboard():
    """Obter dados do dashboard da empresa"""
    try:
        identity = get_jwt_identity()
        if not isinstance(identity, str) or not identity.startswith('company_'):
            return jsonify({'error': 'Acesso negado. Apenas para empresas.'}), 403
        
        company_id = int(identity.split('_')[1])
        company = Company.query.get_or_404(company_id)

        # Estatísticas
        total_vehicles = Vehicle.query.filter_by(company_id=company_id, is_active=True).count()
        featured_vehicles = Vehicle.query.filter_by(company_id=company_id, is_featured=True, is_active=True).count()
        total_contacts = Contact.query.filter_by(company_id=company_id).count()
        recent_contacts = Contact.query.filter_by(company_id=company_id).order_by(Contact.created_at.desc()).limit(5).all()
        
        # Veículos mais visualizados
        top_vehicles = Vehicle.query.filter_by(company_id=company_id, is_active=True).order_by(Vehicle.views_count.desc()).limit(5).all()
        
        return jsonify({
            'company': company.to_dict(),
            'stats': {
                'total_vehicles': total_vehicles,
                'featured_vehicles': featured_vehicles,
                'total_contacts': total_contacts,
                'plan_limit': company.plan.vehicle_limit if company.plan else 0
            },
            'recent_contacts': [contact.to_dict() for contact in recent_contacts],
            'top_vehicles': [vehicle.to_dict() for vehicle in top_vehicles]
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Erro interno do servidor'}), 500

@companies_bp.route('/<int:company_id>/stats', methods=['GET'])
def get_company_stats(company_id):
    """Obter estatísticas de anúncios de uma empresa"""
    try:
        company = Company.query.get_or_404(company_id)
        
        if not company.is_active:
            return jsonify({'error': 'Empresa não encontrada'}), 404
        
        # Contar anúncios ativos por tipo
        active_vehicles = Vehicle.query.filter_by(company_id=company_id, is_active=True).count()
        active_properties = RealEstate.query.filter_by(company_id=company_id, is_active=True).count()
        active_lands = Land.query.filter_by(company_id=company_id, is_active=True).count()
        
        total_active = active_vehicles + active_properties + active_lands
        
        return jsonify({
            'company_id': company_id,
            'company_name': company.name,
            'stats': {
                'total_active_ads': total_active,
                'vehicles': active_vehicles,
                'properties': active_properties,
                'lands': active_lands
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Erro interno do servidor'}), 500

@companies_bp.route('/contacts', methods=['GET'])
@jwt_required()
def get_company_contacts():
    """Obter contatos da empresa"""
    try:
        identity = get_jwt_identity()
        if not isinstance(identity, str) or not identity.startswith('company_'):
            return jsonify({'error': 'Acesso negado. Apenas para empresas.'}), 403
        
        company_id = int(identity.split('_')[1])

        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        status = request.args.get('status')
        contact_type = request.args.get('contact_type')
        
        query = Contact.query.filter_by(company_id=company_id)
        
        if status:
            query = query.filter(Contact.status == status)
        if contact_type:
            query = query.filter(Contact.contact_type == contact_type)
        
        contacts = query.order_by(Contact.created_at.desc()).paginate(
            page=page, per_page=per_page, error_out=False
        )
        
        return jsonify({
            'contacts': [contact.to_dict() for contact in contacts.items],
            'pagination': {
                'page': page,
                'per_page': per_page,
                'total': contacts.total,
                'pages': contacts.pages,
                'has_next': contacts.has_next,
                'has_prev': contacts.has_prev
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Erro interno do servidor'}), 500

@companies_bp.route('/contacts/<int:contact_id>/status', methods=['PUT'])
@jwt_required()
def update_contact_status(contact_id):
    """Atualizar status de um contato"""
    try:
        identity = get_jwt_identity()
        if not isinstance(identity, str) or not identity.startswith('company_'):
            return jsonify({'error': 'Acesso negado. Apenas para empresas.'}), 403
        
        company_id = int(identity.split('_')[1])
        contact = Contact.query.get_or_404(contact_id)
        
        if contact.company_id != company_id:
            return jsonify({'error': 'Acesso negado'}), 403
        
        data = request.get_json()
        
        if 'status' in data:
            contact.status = data['status']
        
        db.session.commit()
        
        return jsonify({
            'message': 'Status atualizado com sucesso',
            'contact': contact.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Erro interno do servidor'}), 500
