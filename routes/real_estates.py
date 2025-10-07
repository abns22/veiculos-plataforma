from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from werkzeug.utils import secure_filename
from models import db, RealEstate, Company
from sqlalchemy import func, or_, and_
from sqlalchemy.orm import joinedload
import os
import json
from datetime import datetime
from utils.completeness import calculate_real_estate_completeness
from utils.smart_sorting import smart_sort_and_paginate

real_estates_bp = Blueprint('real_estates', __name__)

ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp', 'pdf', 'doc', 'docx'}

@real_estates_bp.route('/', methods=['GET'])
def get_real_estates():
    """Listar imóveis com filtros e ordenação por completude"""
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 12, type=int)
        
        # Filtros
        min_price = request.args.get('min_price', type=float)
        max_price = request.args.get('max_price', type=float)
        property_type = request.args.get('property_type')
        min_bedrooms = request.args.get('min_bedrooms', type=int)
        min_bathrooms = request.args.get('min_bathrooms', type=int)
        
        # Query base com eager loading da empresa
        query = RealEstate.query.options(joinedload(RealEstate.company)).filter_by(is_active=True)
        
        # Aplicar filtros
        if min_price:
            query = query.filter(RealEstate.price_total >= min_price)
        if max_price:
            query = query.filter(RealEstate.price_total <= max_price)
        if property_type:
            query = query.filter(RealEstate.property_type == property_type)
        if min_bedrooms:
            query = query.filter(RealEstate.bedrooms >= min_bedrooms)
        if min_bathrooms:
            query = query.filter(RealEstate.bathrooms >= min_bathrooms)
        
        # Buscar todos os imóveis que atendem aos filtros
        real_estates = query.all()
        
        # Converter para dict
        real_estates_dict = [real_estate.to_dict() for real_estate in real_estates]
        
        # Aplicar ordenação inteligente com rodízio diário
        result = smart_sort_and_paginate(
            ads=real_estates_dict,
            completeness_calculator=calculate_real_estate_completeness,
            page=page,
            per_page=per_page
        )
        
        return jsonify({
            'real_estates': result['items'],
            'pagination': result['pagination']
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Erro interno do servidor'}), 500

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@real_estates_bp.route('/', methods=['POST'])
@jwt_required()
def create_real_estate():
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
        
        # Validações básicas - apenas campos essenciais obrigatórios
        if not data.get('title'):
            return jsonify({'error': 'Título é obrigatório'}), 400
        
        if not data.get('description'):
            return jsonify({'error': 'Descrição é obrigatória'}), 400
        
        # Verificar se há pelo menos uma imagem
        if 'images' not in request.files or not request.files.getlist('images'):
            return jsonify({'error': 'Pelo menos uma foto é obrigatória'}), 400
        
        # Criar imóvel - apenas campos obrigatórios definidos, resto opcional
        real_estate = RealEstate(
            company_id=company_id,
            title=data['title'],
            description=data['description'],
            # Campos opcionais - só preenche se fornecidos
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
            price_total=float(data['price_total']) if data.get('price_total') and data['price_total'].strip() else None,
            is_featured=data.get('is_featured') == 'true',
            is_active=data.get('is_active', 'true') == 'true'
        )
        
        db.session.add(real_estate)
        db.session.flush()  # Para obter o ID
        
        # Processar imagens
        images = []
        if 'images' in request.files:
            real_estate_dir = os.path.join(current_app.config['UPLOAD_FOLDER'], 'real_estates', str(real_estate.id))
            os.makedirs(real_estate_dir, exist_ok=True)
            
            for i, file in enumerate(request.files.getlist('images')):
                if file and allowed_file(file.filename):
                    filename = secure_filename(f"{i+1}_{file.filename}")
                    file_path = os.path.join(real_estate_dir, filename)
                    file.save(file_path)
                    images.append(f"real_estates/{real_estate.id}/{filename}")
        
        real_estate.set_images(images)
        
        # Processar descrição de documentos (apenas texto)
        documents_description = data.get('documents_description', '')
        if documents_description:
            real_estate.set_documents([documents_description])  # Usar método set_documents
        
        db.session.commit()
        
        return jsonify({
            'message': 'Imóvel criado com sucesso',
            'real_estate': real_estate.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Erro interno do servidor'}), 500

@real_estates_bp.route('/<int:real_estate_id>', methods=['GET'])
def get_real_estate(real_estate_id):
    """Obter detalhes de um imóvel"""
    try:
        real_estate = RealEstate.query.options(joinedload(RealEstate.company)).get_or_404(real_estate_id)
        
        if not real_estate.is_active:
            return jsonify({'error': 'Imóvel não encontrado'}), 404
        
        # Incrementar visualizações
        real_estate.add_view()
        db.session.commit()
        
        return jsonify({'real_estate': real_estate.to_dict()}), 200
        
    except Exception as e:
        return jsonify({'error': 'Erro interno do servidor'}), 500

@real_estates_bp.route('/<int:real_estate_id>', methods=['PUT'])
@jwt_required()
def update_real_estate(real_estate_id):
    """Atualizar imóvel"""
    try:
        identity = get_jwt_identity()
        if isinstance(identity, str) and identity.startswith('company_'):
            company_id = int(identity.split('_')[1])
        else:
            company_id = int(identity)
        real_estate = RealEstate.query.filter_by(id=real_estate_id, company_id=company_id).first()
        
        if not real_estate:
            return jsonify({'error': 'Imóvel não encontrado'}), 404
        
        data = request.form.to_dict()
        
        # Atualizar campos
        if 'title' in data:
            real_estate.title = data['title']
        if 'description' in data:
            real_estate.description = data['description']
        if 'property_type' in data:
            real_estate.property_type = data['property_type']
        if 'built_area_sqm' in data and data['built_area_sqm']:
            real_estate.built_area_sqm = float(data['built_area_sqm'])
        if 'usable_area_sqm' in data and data['usable_area_sqm']:
            real_estate.usable_area_sqm = float(data['usable_area_sqm'])
        if 'bedrooms' in data and data['bedrooms']:
            real_estate.bedrooms = int(data['bedrooms'])
        if 'bathrooms' in data and data['bathrooms']:
            real_estate.bathrooms = int(data['bathrooms'])
        if 'parking_spaces' in data and data['parking_spaces']:
            real_estate.parking_spaces = int(data['parking_spaces'])
        if 'floor_number' in data and data['floor_number']:
            real_estate.floor_number = int(data['floor_number'])
        if 'hoa_fee' in data and data['hoa_fee']:
            real_estate.hoa_fee = float(data['hoa_fee'])
        if 'iptu' in data and data['iptu']:
            real_estate.iptu = float(data['iptu'])
        if 'has_balcony' in data:
            real_estate.has_balcony = data['has_balcony'] == 'true'
        if 'has_suite' in data:
            real_estate.has_suite = data['has_suite'] == 'true'
        if 'has_elevator' in data:
            real_estate.has_elevator = data['has_elevator'] == 'true'
        if 'has_pool' in data:
            real_estate.has_pool = data['has_pool'] == 'true'
        if 'has_barbecue' in data:
            real_estate.has_barbecue = data['has_barbecue'] == 'true'
        if 'floor_type' in data:
            real_estate.floor_type = data['floor_type']
        if 'finish_level' in data:
            real_estate.finish_level = data['finish_level']
        if 'address' in data:
            real_estate.address = data['address']
        if 'proximity_notes' in data:
            real_estate.proximity_notes = data['proximity_notes']
        if 'has_habite_se' in data:
            real_estate.has_habite_se = data['has_habite_se'] == 'true'
        if 'registry_info' in data:
            real_estate.registry_info = data['registry_info']
        if 'visit_availability' in data:
            real_estate.visit_availability = data['visit_availability']
        if 'price_total' in data and data['price_total']:
            real_estate.price_total = float(data['price_total'])
        if 'is_featured' in data:
            real_estate.is_featured = data['is_featured'] == 'true'
        if 'is_active' in data:
            real_estate.is_active = data['is_active'] == 'true'
        
        # Processar novas imagens
        if 'images' in request.files:
            real_estate_dir = os.path.join(current_app.config['UPLOAD_FOLDER'], 'real_estates', str(real_estate.id))
            os.makedirs(real_estate_dir, exist_ok=True)
            
            new_images = real_estate.get_images()
            for i, file in enumerate(request.files.getlist('images')):
                if file and allowed_file(file.filename):
                    filename = secure_filename(f"{len(new_images)+i+1}_{file.filename}")
                    file_path = os.path.join(real_estate_dir, filename)
                    file.save(file_path)
                    new_images.append(f"real_estates/{real_estate.id}/{filename}")
            
            real_estate.set_images(new_images)
        
        # Processar novos documentos
        if 'documents' in request.files:
            real_estate_dir = os.path.join(current_app.config['UPLOAD_FOLDER'], 'real_estates', str(real_estate.id))
            os.makedirs(real_estate_dir, exist_ok=True)
            
            new_documents = real_estate.get_documents()
            for i, file in enumerate(request.files.getlist('documents')):
                if file and allowed_file(file.filename):
                    filename = secure_filename(f"doc_{len(new_documents)+i+1}_{file.filename}")
                    file_path = os.path.join(real_estate_dir, filename)
                    file.save(file_path)
                    new_documents.append(f"real_estates/{real_estate.id}/{filename}")
            
            real_estate.set_documents(new_documents)
        
        real_estate.updated_at = datetime.utcnow()
        db.session.commit()
        
        return jsonify({
            'message': 'Imóvel atualizado com sucesso',
            'real_estate': real_estate.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Erro interno do servidor'}), 500

@real_estates_bp.route('/<int:real_estate_id>', methods=['DELETE'])
@jwt_required()
def delete_real_estate(real_estate_id):
    """Deletar imóvel"""
    try:
        identity = get_jwt_identity()
        if isinstance(identity, str) and identity.startswith('company_'):
            company_id = int(identity.split('_')[1])
        else:
            company_id = int(identity)
        real_estate = RealEstate.query.filter_by(id=real_estate_id, company_id=company_id).first()
        
        if not real_estate:
            return jsonify({'error': 'Imóvel não encontrado'}), 404
        
        db.session.delete(real_estate)
        db.session.commit()
        
        return jsonify({'message': 'Imóvel deletado com sucesso'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Erro interno do servidor'}), 500

@real_estates_bp.route('/<int:real_estate_id>/whatsapp', methods=['POST'])
def increment_whatsapp_contact(real_estate_id):
    """Incrementar contador de contatos via WhatsApp para um imóvel"""
    try:
        real_estate = RealEstate.query.get_or_404(real_estate_id)
        real_estate.whatsapp_contact_count += 1
        db.session.commit()
        return jsonify({
            'message': 'Contador de WhatsApp incrementado com sucesso',
            'whatsapp_contact_count': real_estate.whatsapp_contact_count
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Erro interno do servidor'}), 500
