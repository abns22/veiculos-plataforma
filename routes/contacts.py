from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, Contact, Vehicle, Company, User
from datetime import datetime

contacts_bp = Blueprint('contacts', __name__)

@contacts_bp.route('/', methods=['GET'])
@jwt_required()
def get_user_contacts():
    """Obter contatos do usuário logado"""
    try:
        identity = get_jwt_identity()
        
        # Verificar se é usuário
        if isinstance(identity, str) and identity.startswith('company_'):
            return jsonify({'error': 'Acesso negado'}), 403
        
        # Processar identity baseado no novo formato
        if isinstance(identity, str):
            if identity.startswith('user_'):
                user_id = int(identity.split('_')[1])
            else:
                # Fallback para formato antigo
                user_id = int(identity)
        else:
            user_id = int(identity)
        user = User.query.get_or_404(user_id)
        
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        
        contacts = Contact.query.filter_by(user_id=user_id).order_by(
            Contact.created_at.desc()
        ).paginate(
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

@contacts_bp.route('/<int:contact_id>', methods=['GET'])
@jwt_required()
def get_contact(contact_id):
    """Obter detalhes de um contato específico"""
    try:
        identity = get_jwt_identity()
        contact = Contact.query.get_or_404(contact_id)
        
        # Verificar se o usuário tem acesso ao contato
        if isinstance(identity, str) and identity.startswith('company_'):
            company_id = int(identity.split('_')[1])
            if contact.company_id != company_id:
                return jsonify({'error': 'Acesso negado'}), 403
        else:
            # Processar identity baseado no novo formato
            if isinstance(identity, str):
                if identity.startswith('user_'):
                    user_id = int(identity.split('_')[1])
                else:
                    # Fallback para formato antigo
                    user_id = int(identity)
            else:
                user_id = int(identity)
            if contact.user_id != user_id:
                return jsonify({'error': 'Acesso negado'}), 403
        
        return jsonify(contact.to_dict()), 200
        
    except Exception as e:
        return jsonify({'error': 'Erro interno do servidor'}), 500

@contacts_bp.route('/<int:contact_id>', methods=['PUT'])
@jwt_required()
def update_contact(contact_id):
    """Atualizar contato (apenas usuário que criou ou empresa)"""
    try:
        identity = get_jwt_identity()
        contact = Contact.query.get_or_404(contact_id)
        
        # Verificar permissões
        if isinstance(identity, str) and identity.startswith('company_'):
            company_id = int(identity.split('_')[1])
            if contact.company_id != company_id:
                return jsonify({'error': 'Acesso negado'}), 403
        else:
            # Processar identity baseado no novo formato
            if isinstance(identity, str):
                if identity.startswith('user_'):
                    user_id = int(identity.split('_')[1])
                else:
                    # Fallback para formato antigo
                    user_id = int(identity)
            else:
                user_id = int(identity)
            if contact.user_id != user_id:
                return jsonify({'error': 'Acesso negado'}), 403
        
        data = request.get_json()
        
        # Atualizar campos permitidos
        if 'message' in data:
            contact.message = data['message']
        if 'contact_type' in data:
            contact.contact_type = data['contact_type']
        
        # Apenas empresas podem alterar status
        if isinstance(identity, str) and identity.startswith('company_'):
            if 'status' in data:
                contact.status = data['status']
        
        db.session.commit()
        
        return jsonify({
            'message': 'Contato atualizado com sucesso',
            'contact': contact.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Erro interno do servidor'}), 500

@contacts_bp.route('/<int:contact_id>', methods=['DELETE'])
@jwt_required()
def delete_contact(contact_id):
    """Deletar contato (apenas usuário que criou)"""
    try:
        identity = get_jwt_identity()
        contact = Contact.query.get_or_404(contact_id)
        
        # Apenas usuários podem deletar seus próprios contatos
        if isinstance(identity, str) and identity.startswith('company_'):
            return jsonify({'error': 'Acesso negado'}), 403
        
        # Processar identity baseado no novo formato
        if isinstance(identity, str):
            if identity.startswith('user_'):
                user_id = int(identity.split('_')[1])
            else:
                # Fallback para formato antigo
                user_id = int(identity)
        else:
            user_id = int(identity)
        if contact.user_id != user_id:
            return jsonify({'error': 'Acesso negado'}), 403
        
        db.session.delete(contact)
        db.session.commit()
        
        return jsonify({'message': 'Contato removido com sucesso'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Erro interno do servidor'}), 500

@contacts_bp.route('/stats', methods=['GET'])
@jwt_required()
def get_contact_stats():
    """Obter estatísticas de contatos"""
    try:
        identity = get_jwt_identity()
        
        if isinstance(identity, str) and identity.startswith('company_'):
            # Estatísticas da empresa
            company_id = int(identity.split('_')[1])
            
            total_contacts = Contact.query.filter_by(company_id=company_id).count()
            new_contacts = Contact.query.filter_by(company_id=company_id, status='new').count()
            contacted = Contact.query.filter_by(company_id=company_id, status='contacted').count()
            converted = Contact.query.filter_by(company_id=company_id, status='converted').count()
            lost = Contact.query.filter_by(company_id=company_id, status='lost').count()
            
            # Contatos por tipo
            interest_contacts = Contact.query.filter_by(company_id=company_id, contact_type='interest').count()
            question_contacts = Contact.query.filter_by(company_id=company_id, contact_type='question').count()
            visit_contacts = Contact.query.filter_by(company_id=company_id, contact_type='visit').count()
            
            # Contatos por veículo (top 5)
            top_vehicles = db.session.query(
                Vehicle.id, Vehicle.title, db.func.count(Contact.id).label('contact_count')
            ).join(Contact).filter(
                Contact.company_id == company_id
            ).group_by(Vehicle.id, Vehicle.title).order_by(
                db.func.count(Contact.id).desc()
            ).limit(5).all()
            
            return jsonify({
                'total_contacts': total_contacts,
                'by_status': {
                    'new': new_contacts,
                    'contacted': contacted,
                    'converted': converted,
                    'lost': lost
                },
                'by_type': {
                    'interest': interest_contacts,
                    'question': question_contacts,
                    'visit': visit_contacts
                },
                'top_vehicles': [
                    {
                        'vehicle_id': vehicle.id,
                        'title': vehicle.title,
                        'contact_count': vehicle.contact_count
                    }
                    for vehicle in top_vehicles
                ]
            }), 200
            
        else:
            # Estatísticas do usuário
            # Processar identity baseado no novo formato
            if isinstance(identity, str):
                if identity.startswith('user_'):
                    user_id = int(identity.split('_')[1])
                else:
                    # Fallback para formato antigo
                    user_id = int(identity)
            else:
                user_id = int(identity)
                
            total_contacts = Contact.query.filter_by(user_id=user_id).count()
            
            # Contatos por status
            new_contacts = Contact.query.filter_by(user_id=user_id, status='new').count()
            contacted = Contact.query.filter_by(user_id=user_id, status='contacted').count()
            converted = Contact.query.filter_by(user_id=user_id, status='converted').count()
            
            return jsonify({
                'total_contacts': total_contacts,
                'by_status': {
                    'new': new_contacts,
                    'contacted': contacted,
                    'converted': converted
                }
            }), 200
            
    except Exception as e:
        return jsonify({'error': 'Erro interno do servidor'}), 500