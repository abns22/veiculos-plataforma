from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity, get_jwt
from models import db, Vehicle, Company, Contact
from werkzeug.utils import secure_filename
import os
import json
from datetime import datetime

vehicles_bp = Blueprint('vehicles', __name__)

ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp'}
MAX_IMAGES = 10

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@vehicles_bp.route('/', methods=['GET'])
def get_vehicles():
    """Listar veículos com filtros e paginação (versão simplificada)"""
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
        
        # Ordenação simples (sem smart_sorting)
        query = query.order_by(Vehicle.created_at.desc())
        
        # Paginação
        total = query.count()
        vehicles = query.offset((page - 1) * per_page).limit(per_page).all()
        
        # Converter para dict
        vehicles_data = []
        for vehicle in vehicles:
            try:
                vehicle_dict = vehicle.to_dict()
                vehicles_data.append(vehicle_dict)
            except Exception as e:
                print(f"Erro ao processar veículo {vehicle.id}: {e}")
                continue
        
        return jsonify({
            'vehicles': vehicles_data,
            'pagination': {
                'page': page,
                'per_page': per_page,
                'total': total,
                'pages': (total + per_page - 1) // per_page,
                'has_next': page * per_page < total,
                'has_prev': page > 1
            }
        }), 200
        
    except Exception as e:
        print(f"Erro na API de veículos: {e}")
        return jsonify({'error': 'Erro interno do servidor'}), 500

@vehicles_bp.route('/user', methods=['GET'])
@jwt_required()
def get_user_vehicles():
    """Listar veículos do usuário autenticado"""
    try:
        identity = get_jwt_identity()
        jwt_data = get_jwt()
        user_type = jwt_data.get('type', 'user')
        
        # Processar identity
        if isinstance(identity, str):
            if identity.startswith('company_'):
                user_id = int(identity.split('_')[1])
                user_type = 'company'
            elif identity.startswith('user_'):
                user_id = int(identity.split('_')[1])
                user_type = 'user'
            else:
                user_id = int(identity)
        else:
            user_id = int(identity)
        
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 12, type=int)
        
        if user_type == 'company':
            query = Vehicle.query.filter_by(company_id=user_id, is_active=True)
        else:
            query = Vehicle.query.filter_by(user_id=user_id, is_active=True)
        
        # Ordenação simples
        query = query.order_by(Vehicle.created_at.desc())
        
        # Paginação
        total = query.count()
        vehicles = query.offset((page - 1) * per_page).limit(per_page).all()
        
        # Converter para dict
        vehicles_data = []
        for vehicle in vehicles:
            try:
                vehicle_dict = vehicle.to_dict()
                vehicles_data.append(vehicle_dict)
            except Exception as e:
                print(f"Erro ao processar veículo {vehicle.id}: {e}")
                continue
        
        return jsonify({
            'vehicles': vehicles_data,
            'pagination': {
                'page': page,
                'per_page': per_page,
                'total': total,
                'pages': (total + per_page - 1) // per_page,
                'has_next': page * per_page < total,
                'has_prev': page > 1
            }
        }), 200
        
    except Exception as e:
        print(f"Erro na API de veículos do usuário: {e}")
        return jsonify({'error': 'Erro interno do servidor'}), 500

# Manter outras funções existentes...
