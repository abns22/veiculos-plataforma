from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from werkzeug.utils import secure_filename
from models import db, RealEstate, Company
from sqlalchemy import func, or_, and_
import os
import json
from datetime import datetime

properties_bp = Blueprint('properties', __name__)

ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp', 'pdf', 'doc', 'docx'}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@properties_bp.route('/', methods=['POST'])
@jwt_required()
def create_property():
    """Criar novo imóvel"""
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
        
        # Validações básicas
        if not data.get('title'):
            return jsonify({'error': 'Título é obrigatório'}), 400
        
        if not data.get('price_total'):
            return jsonify({'error': 'Preço total é obrigatório'}), 400
        
        # Criar imóvel
        property = RealEstate(
            company_id=company_id,
            title=data['title'],
            description=data.get('description', ''),
            property_type=data.get('property_type'),
            built_area_sqm=float(data['built_area_sqm']) if data.get('built_area_sqm') else None,
            usable_area_sqm=float(data['usable_area_sqm']) if data.get('usable_area_sqm') else None,
            bedrooms=int(data['bedrooms']) if data.get('bedrooms') else None,
            bathrooms=int(data['bathrooms']) if data.get('bathrooms') else None,
            parking_spaces=int(data['parking_spaces']) if data.get('parking_spaces') else None,
            floor_number=int(data['floor_number']) if data.get('floor_number') else None,
            hoa_fee=float(data['hoa_fee']) if data.get('hoa_fee') else None,
            iptu=float(data['iptu']) if data.get('iptu') else None,
            has_balcony=data.get('has_balcony') == 'true',
            has_suite=data.get('has_suite') == 'true',
            has_elevator=data.get('has_elevator') == 'true',
            has_pool=data.get('has_pool') == 'true',
            has_barbecue=data.get('has_barbecue') == 'true',
            floor_type=data.get('floor_type'),
            finish_level=data.get('finish_level'),
            address=data.get('address'),
            proximity_notes=data.get('proximity_notes'),
            has_habite_se=data.get('has_habite_se') == 'true',
            registry_info=data.get('registry_info'),
            visit_availability=data.get('visit_availability'),
            price_total=float(data['price_total']),
            is_featured=data.get('is_featured') == 'true',
            is_active=data.get('is_active', 'true') == 'true'
        )
        
        db.session.add(property)
        db.session.flush()  # Para obter o ID
        
        # Processar imagens
        images = []
        if 'images' in request.files:
            property_dir = os.path.join(current_app.config['UPLOAD_FOLDER'], 'properties', str(property.id))
            os.makedirs(property_dir, exist_ok=True)
            
            for i, file in enumerate(request.files.getlist('images')):
                if file and allowed_file(file.filename):
                    filename = secure_filename(f"{i+1}_{file.filename}")
                    file_path = os.path.join(property_dir, filename)
                    file.save(file_path)
                    images.append(f"properties/{property.id}/{filename}")
        
        property.set_images(images)
        
        # Processar documentos
        documents = []
        if 'documents' in request.files:
            property_dir = os.path.join(current_app.config['UPLOAD_FOLDER'], 'properties', str(property.id))
            os.makedirs(property_dir, exist_ok=True)
            
            for i, file in enumerate(request.files.getlist('documents')):
                if file and allowed_file(file.filename):
                    filename = secure_filename(f"doc_{i+1}_{file.filename}")
                    file_path = os.path.join(property_dir, filename)
                    file.save(file_path)
                    documents.append(f"properties/{property.id}/{filename}")
        
        property.set_documents(documents)
        
        db.session.commit()
        
        return jsonify({
            'message': 'Imóvel criado com sucesso',
            'property': property.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Erro interno do servidor'}), 500

@properties_bp.route('/<int:property_id>', methods=['GET'])
def get_property(property_id):
    """Obter detalhes de um imóvel"""
    try:
        property = RealEstate.query.get_or_404(property_id)
        
        if not property.is_active:
            return jsonify({'error': 'Imóvel não encontrado'}), 404
        
        # Incrementar visualizações
        property.add_view()
        db.session.commit()
        
        return jsonify({'property': property.to_dict()}), 200
        
    except Exception as e:
        return jsonify({'error': 'Erro interno do servidor'}), 500

@properties_bp.route('/<int:property_id>', methods=['PUT'])
@jwt_required()
def update_property(property_id):
    """Atualizar imóvel"""
    try:
        identity = get_jwt_identity()
        if isinstance(identity, str) and identity.startswith('company_'):
            company_id = int(identity.split('_')[1])
        else:
            company_id = int(identity)
        property = RealEstate.query.filter_by(id=property_id, company_id=company_id).first()
        
        if not property:
            return jsonify({'error': 'Imóvel não encontrado'}), 404
        
        data = request.form.to_dict()
        
        # Atualizar campos
        if 'title' in data:
            property.title = data['title']
        if 'description' in data:
            property.description = data['description']
        if 'property_type' in data:
            property.property_type = data['property_type']
        if 'built_area_sqm' in data and data['built_area_sqm']:
            property.built_area_sqm = float(data['built_area_sqm'])
        if 'usable_area_sqm' in data and data['usable_area_sqm']:
            property.usable_area_sqm = float(data['usable_area_sqm'])
        if 'bedrooms' in data and data['bedrooms']:
            property.bedrooms = int(data['bedrooms'])
        if 'bathrooms' in data and data['bathrooms']:
            property.bathrooms = int(data['bathrooms'])
        if 'parking_spaces' in data and data['parking_spaces']:
            property.parking_spaces = int(data['parking_spaces'])
        if 'floor_number' in data and data['floor_number']:
            property.floor_number = int(data['floor_number'])
        if 'hoa_fee' in data and data['hoa_fee']:
            property.hoa_fee = float(data['hoa_fee'])
        if 'iptu' in data and data['iptu']:
            property.iptu = float(data['iptu'])
        if 'has_balcony' in data:
            property.has_balcony = data['has_balcony'] == 'true'
        if 'has_suite' in data:
            property.has_suite = data['has_suite'] == 'true'
        if 'has_elevator' in data:
            property.has_elevator = data['has_elevator'] == 'true'
        if 'has_pool' in data:
            property.has_pool = data['has_pool'] == 'true'
        if 'has_barbecue' in data:
            property.has_barbecue = data['has_barbecue'] == 'true'
        if 'floor_type' in data:
            property.floor_type = data['floor_type']
        if 'finish_level' in data:
            property.finish_level = data['finish_level']
        if 'address' in data:
            property.address = data['address']
        if 'proximity_notes' in data:
            property.proximity_notes = data['proximity_notes']
        if 'has_habite_se' in data:
            property.has_habite_se = data['has_habite_se'] == 'true'
        if 'registry_info' in data:
            property.registry_info = data['registry_info']
        if 'visit_availability' in data:
            property.visit_availability = data['visit_availability']
        if 'price_total' in data:
            property.price_total = float(data['price_total'])
        if 'is_featured' in data:
            property.is_featured = data['is_featured'] == 'true'
        if 'is_active' in data:
            property.is_active = data['is_active'] == 'true'
        
        # Processar novas imagens
        if 'images' in request.files:
            property_dir = os.path.join(current_app.config['UPLOAD_FOLDER'], 'properties', str(property.id))
            os.makedirs(property_dir, exist_ok=True)
            
            new_images = property.get_images()
            for i, file in enumerate(request.files.getlist('images')):
                if file and allowed_file(file.filename):
                    filename = secure_filename(f"{len(new_images)+i+1}_{file.filename}")
                    file_path = os.path.join(property_dir, filename)
                    file.save(file_path)
                    new_images.append(f"properties/{property.id}/{filename}")
            
            property.set_images(new_images)
        
        # Processar novos documentos
        if 'documents' in request.files:
            property_dir = os.path.join(current_app.config['UPLOAD_FOLDER'], 'properties', str(property.id))
            os.makedirs(property_dir, exist_ok=True)
            
            new_documents = property.get_documents()
            for i, file in enumerate(request.files.getlist('documents')):
                if file and allowed_file(file.filename):
                    filename = secure_filename(f"doc_{len(new_documents)+i+1}_{file.filename}")
                    file_path = os.path.join(property_dir, filename)
                    file.save(file_path)
                    new_documents.append(f"properties/{property.id}/{filename}")
            
            property.set_documents(new_documents)
        
        property.updated_at = datetime.utcnow()
        db.session.commit()
        
        return jsonify({
            'message': 'Imóvel atualizado com sucesso',
            'property': property.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Erro interno do servidor'}), 500

@properties_bp.route('/<int:property_id>', methods=['DELETE'])
@jwt_required()
def delete_property(property_id):
    """Deletar imóvel"""
    try:
        identity = get_jwt_identity()
        if isinstance(identity, str) and identity.startswith('company_'):
            company_id = int(identity.split('_')[1])
        else:
            company_id = int(identity)
        property = RealEstate.query.filter_by(id=property_id, company_id=company_id).first()
        
        if not property:
            return jsonify({'error': 'Imóvel não encontrado'}), 404
        
        db.session.delete(property)
        db.session.commit()
        
        return jsonify({'message': 'Imóvel deletado com sucesso'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Erro interno do servidor'}), 500

@properties_bp.route('/<int:property_id>/whatsapp', methods=['POST'])
def increment_whatsapp_contact(property_id):
    """Incrementar contador de contatos via WhatsApp para um imóvel"""
    try:
        property = RealEstate.query.get_or_404(property_id)
        property.whatsapp_contact_count += 1
        db.session.commit()
        return jsonify({
            'message': 'Contador de WhatsApp incrementado com sucesso',
            'whatsapp_contact_count': property.whatsapp_contact_count
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Erro interno do servidor'}), 500

@properties_bp.route('/company/<int:company_id>', methods=['GET'])
def get_company_properties(company_id):
    """Obter imóveis de uma empresa"""
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 12, type=int)
        status = request.args.get('status', 'all')  # all, active, inactive
        sort_by = request.args.get('sort_by', 'created_at')
        sort_order = request.args.get('sort_order', 'desc')
        has_whatsapp = request.args.get('has_whatsapp', 'all')  # all, with, without
        
        # Query base
        query = RealEstate.query.filter_by(company_id=company_id)
        
        # Filtro de status
        if status == 'active':
            query = query.filter_by(is_active=True)
        elif status == 'inactive':
            query = query.filter_by(is_active=False)
        
        # Filtro de WhatsApp
        if has_whatsapp == 'with':
            query = query.filter(RealEstate.whatsapp_contact_count > 0)
        elif has_whatsapp == 'without':
            query = query.filter(RealEstate.whatsapp_contact_count == 0)
        
        # Ordenação
        if sort_by == 'price':
            order_column = RealEstate.price_total
        elif sort_by == 'views':
            order_column = RealEstate.views_count
        elif sort_by == 'whatsapp':
            order_column = RealEstate.whatsapp_contact_count
        else:
            order_column = RealEstate.created_at
        
        if sort_order == 'asc':
            query = query.order_by(order_column.asc())
        else:
            query = query.order_by(order_column.desc())
        
        # Paginação
        properties = query.paginate(
            page=page, per_page=per_page, error_out=False
        )
        
        return jsonify({
            'properties': [property.to_dict() for property in properties.items],
            'pagination': {
                'page': page,
                'per_page': per_page,
                'total': properties.total,
                'pages': properties.pages,
                'has_next': properties.has_next,
                'has_prev': properties.has_prev
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Erro interno do servidor'}), 500
