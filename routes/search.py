from flask import Blueprint, request, jsonify
from models import db, Vehicle, Company, RealEstate, Land
from sqlalchemy import func, or_, and_
from utils.completeness import calculate_vehicle_completeness, calculate_real_estate_completeness, calculate_land_completeness
from utils.smart_sorting import smart_sort_and_paginate

search_bp = Blueprint('search', __name__)

@search_bp.route('/vehicles', methods=['GET'])
def search_vehicles():
    """Busca avançada de veículos"""
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 12, type=int)
        
        # Parâmetros de busca
        search = request.args.get('search', '').strip()
        brand = request.args.get('brand', '').strip()
        model = request.args.get('model', '').strip()
        year_min = request.args.get('year_min', type=int)
        year_max = request.args.get('year_max', type=int)
        price_min = request.args.get('price_min', type=float)
        price_max = request.args.get('price_max', type=float)
        fuel_type = request.args.get('fuel_type', '').strip()
        transmission = request.args.get('transmission', '').strip()
        color = request.args.get('color', '').strip()
        doors = request.args.get('doors', type=int)
        city = request.args.get('city', '').strip()
        state = request.args.get('state', '').strip()
        mileage_max = request.args.get('mileage_max', type=int)
        featured = request.args.get('featured', type=bool)
        
        # Ordenação
        sort_by = request.args.get('sort_by', 'created_at')  # price, year, mileage, created_at, views
        sort_order = request.args.get('sort_order', 'desc')  # asc, desc
        
        # Query base
        query = Vehicle.query.filter_by(is_active=True)
        
        # Filtros de texto
        if search:
            search_filter = or_(
                Vehicle.title.ilike(f'%{search}%'),
                Vehicle.description.ilike(f'%{search}%'),
                Vehicle.brand.ilike(f'%{search}%'),
                Vehicle.model.ilike(f'%{search}%')
            )
            query = query.filter(search_filter)
        
        if brand:
            query = query.filter(Vehicle.brand.ilike(f'%{brand}%'))
        
        if model:
            query = query.filter(Vehicle.model.ilike(f'%{model}%'))
        
        # Filtros numéricos
        if year_min:
            query = query.filter(Vehicle.year >= year_min)
        if year_max:
            query = query.filter(Vehicle.year <= year_max)
        
        if price_min:
            query = query.filter(Vehicle.price >= price_min)
        if price_max:
            query = query.filter(Vehicle.price <= price_max)
        
        if mileage_max:
            query = query.filter(Vehicle.mileage <= mileage_max)
        
        # Filtros de categoria
        if fuel_type:
            query = query.filter(Vehicle.fuel_type == fuel_type)
        
        if transmission:
            query = query.filter(Vehicle.transmission == transmission)
        
        if color:
            query = query.filter(Vehicle.color.ilike(f'%{color}%'))
        
        if doors:
            query = query.filter(Vehicle.doors == doors)
        
        if featured is not None:
            query = query.filter(Vehicle.is_featured == featured)
        
        # Filtros de localização
        if city or state:
            query = query.join(Company)
            if city:
                query = query.filter(Company.city.ilike(f'%{city}%'))
            if state:
                query = query.filter(Company.state == state)
        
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
            'pagination': result['pagination'],
            'filters_applied': {
                'search': search,
                'brand': brand,
                'model': model,
                'year_min': year_min,
                'year_max': year_max,
                'price_min': price_min,
                'price_max': price_max,
                'fuel_type': fuel_type,
                'transmission': transmission,
                'color': color,
                'doors': doors,
                'city': city,
                'state': state,
                'mileage_max': mileage_max,
                'featured': featured,
                'sort_by': sort_by,
                'sort_order': sort_order
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Erro interno do servidor'}), 500

@search_bp.route('/filters', methods=['GET'])
def get_search_filters():
    """Obter opções disponíveis para filtros"""
    try:
        # Marcas disponíveis
        brands = db.session.query(Vehicle.brand).filter(
            Vehicle.is_active == True,
            Vehicle.brand.isnot(None)
        ).distinct().order_by(Vehicle.brand).all()
        brands = [brand[0] for brand in brands]
        
        # Modelos disponíveis
        models = db.session.query(Vehicle.model).filter(
            Vehicle.is_active == True,
            Vehicle.model.isnot(None)
        ).distinct().order_by(Vehicle.model).all()
        models = [model[0] for model in models]
        
        # Tipos de combustível
        fuel_types = db.session.query(Vehicle.fuel_type).filter(
            Vehicle.is_active == True,
            Vehicle.fuel_type.isnot(None)
        ).distinct().order_by(Vehicle.fuel_type).all()
        fuel_types = [fuel[0] for fuel in fuel_types]
        
        # Tipos de transmissão
        transmissions = db.session.query(Vehicle.transmission).filter(
            Vehicle.is_active == True,
            Vehicle.transmission.isnot(None)
        ).distinct().order_by(Vehicle.transmission).all()
        transmissions = [trans[0] for trans in transmissions]
        
        # Cores
        colors = db.session.query(Vehicle.color).filter(
            Vehicle.is_active == True,
            Vehicle.color.isnot(None)
        ).distinct().order_by(Vehicle.color).all()
        colors = [color[0] for color in colors]
        
        # Cidades
        cities = db.session.query(Company.city).filter(
            Company.is_active == True,
            Company.city.isnot(None)
        ).distinct().order_by(Company.city).all()
        cities = [city[0] for city in cities]
        
        # Estados
        states = db.session.query(Company.state).filter(
            Company.is_active == True,
            Company.state.isnot(None)
        ).distinct().order_by(Company.state).all()
        states = [state[0] for state in states]
        
        # Faixas de preço
        price_stats = db.session.query(
            func.min(Vehicle.price),
            func.max(Vehicle.price)
        ).filter(Vehicle.is_active == True).first()
        
        # Faixas de ano
        year_stats = db.session.query(
            func.min(Vehicle.year),
            func.max(Vehicle.year)
        ).filter(Vehicle.is_active == True).first()
        
        # Faixas de quilometragem
        mileage_stats = db.session.query(
            func.min(Vehicle.mileage),
            func.max(Vehicle.mileage)
        ).filter(
            Vehicle.is_active == True,
            Vehicle.mileage.isnot(None)
        ).first()
        
        return jsonify({
            'brands': brands,
            'models': models,
            'fuel_types': fuel_types,
            'transmissions': transmissions,
            'colors': colors,
            'cities': cities,
            'states': states,
            'price_range': {
                'min': float(price_stats[0]) if price_stats[0] else 0,
                'max': float(price_stats[1]) if price_stats[1] else 0
            },
            'year_range': {
                'min': year_stats[0] if year_stats[0] else 0,
                'max': year_stats[1] if year_stats[1] else 0
            },
            'mileage_range': {
                'min': mileage_stats[0] if mileage_stats[0] else 0,
                'max': mileage_stats[1] if mileage_stats[1] else 0
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Erro interno do servidor'}), 500

@search_bp.route('/suggestions', methods=['GET'])
def get_search_suggestions():
    """Obter sugestões de busca (autocomplete)"""
    try:
        query = request.args.get('q', '').strip()
        
        if len(query) < 2:
            return jsonify({'suggestions': []}), 200
        
        # Buscar em títulos de veículos
        vehicle_suggestions = db.session.query(Vehicle.title).filter(
            Vehicle.is_active == True,
            Vehicle.title.ilike(f'%{query}%')
        ).distinct().limit(5).all()
        
        # Buscar em marcas
        brand_suggestions = db.session.query(Vehicle.brand).filter(
            Vehicle.is_active == True,
            Vehicle.brand.ilike(f'%{query}%')
        ).distinct().limit(5).all()
        
        # Buscar em modelos
        model_suggestions = db.session.query(Vehicle.model).filter(
            Vehicle.is_active == True,
            Vehicle.model.ilike(f'%{query}%')
        ).distinct().limit(5).all()
        
        # Combinar sugestões
        suggestions = []
        
        for suggestion in vehicle_suggestions:
            suggestions.append({
                'text': suggestion[0],
                'type': 'vehicle'
            })
        
        for suggestion in brand_suggestions:
            suggestions.append({
                'text': suggestion[0],
                'type': 'brand'
            })
        
        for suggestion in model_suggestions:
            suggestions.append({
                'text': suggestion[0],
                'type': 'model'
            })
        
        # Remover duplicatas e limitar
        seen = set()
        unique_suggestions = []
        for suggestion in suggestions:
            if suggestion['text'] not in seen:
                seen.add(suggestion['text'])
                unique_suggestions.append(suggestion)
                if len(unique_suggestions) >= 10:
                    break
        
        return jsonify({'suggestions': unique_suggestions}), 200
        
    except Exception as e:
        return jsonify({'error': 'Erro interno do servidor'}), 500

@search_bp.route('/properties', methods=['GET'])
def search_properties():
    """Busca avançada de imóveis"""
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 12, type=int)
        
        # Parâmetros de busca
        search = request.args.get('search', '').strip()
        property_type = request.args.get('property_type', '').strip()
        bedrooms_min = request.args.get('bedrooms_min', type=int)
        bedrooms_max = request.args.get('bedrooms_max', type=int)
        bathrooms_min = request.args.get('bathrooms_min', type=int)
        bathrooms_max = request.args.get('bathrooms_max', type=int)
        price_min = request.args.get('price_min', type=float)
        price_max = request.args.get('price_max', type=float)
        area_min = request.args.get('area_min', type=float)
        area_max = request.args.get('area_max', type=float)
        city = request.args.get('city', '').strip()
        state = request.args.get('state', '').strip()
        featured = request.args.get('featured', type=bool)
        
        # Filtros específicos de imóveis
        has_balcony = request.args.get('has_balcony', type=bool)
        has_suite = request.args.get('has_suite', type=bool)
        has_elevator = request.args.get('has_elevator', type=bool)
        has_pool = request.args.get('has_pool', type=bool)
        has_parking = request.args.get('has_parking', type=bool)
        
        # Ordenação
        sort_by = request.args.get('sort_by', 'created_at')  # price, area, bedrooms, created_at, views
        sort_order = request.args.get('sort_order', 'desc')  # asc, desc
        
        # Query base
        query = RealEstate.query.filter_by(is_active=True)
        
        # Filtros de texto
        if search:
            search_filter = or_(
                RealEstate.title.ilike(f'%{search}%'),
                RealEstate.description.ilike(f'%{search}%'),
                RealEstate.address.ilike(f'%{search}%')
            )
            query = query.filter(search_filter)
        
        if property_type:
            query = query.filter(RealEstate.property_type == property_type)
        
        # Filtros numéricos
        if bedrooms_min:
            query = query.filter(RealEstate.bedrooms >= bedrooms_min)
        if bedrooms_max:
            query = query.filter(RealEstate.bedrooms <= bedrooms_max)
        
        if bathrooms_min:
            query = query.filter(RealEstate.bathrooms >= bathrooms_min)
        if bathrooms_max:
            query = query.filter(RealEstate.bathrooms <= bathrooms_max)
        
        if price_min:
            query = query.filter(RealEstate.price_total >= price_min)
        if price_max:
            query = query.filter(RealEstate.price_total <= price_max)
        
        if area_min:
            query = query.filter(RealEstate.built_area_sqm >= area_min)
        if area_max:
            query = query.filter(RealEstate.built_area_sqm <= area_max)
        
        # Filtros específicos
        if has_balcony is not None:
            query = query.filter(RealEstate.has_balcony == has_balcony)
        if has_suite is not None:
            query = query.filter(RealEstate.has_suite == has_suite)
        if has_elevator is not None:
            query = query.filter(RealEstate.has_elevator == has_elevator)
        if has_pool is not None:
            query = query.filter(RealEstate.has_pool == has_pool)
        if has_parking is not None:
            if has_parking:
                query = query.filter(RealEstate.parking_spaces > 0)
            else:
                query = query.filter(RealEstate.parking_spaces == 0)
        
        if featured is not None:
            query = query.filter(RealEstate.is_featured == featured)
        
        # Filtros de localização
        if city or state:
            query = query.join(Company)
            if city:
                query = query.filter(Company.city.ilike(f'%{city}%'))
            if state:
                query = query.filter(Company.state == state)
        
        # Buscar todos os imóveis que atendem aos filtros
        properties = query.all()
        
        # Converter para dict
        properties_dict = [property.to_dict() for property in properties]
        
        # Aplicar ordenação inteligente com rodízio diário
        result = smart_sort_and_paginate(
            ads=properties_dict,
            completeness_calculator=calculate_real_estate_completeness,
            page=page,
            per_page=per_page
        )
        
        return jsonify({
            'properties': result['items'],
            'pagination': result['pagination'],
            'filters_applied': {
                'search': search,
                'property_type': property_type,
                'bedrooms_min': bedrooms_min,
                'bedrooms_max': bedrooms_max,
                'bathrooms_min': bathrooms_min,
                'bathrooms_max': bathrooms_max,
                'price_min': price_min,
                'price_max': price_max,
                'area_min': area_min,
                'area_max': area_max,
                'city': city,
                'state': state,
                'featured': featured,
                'has_balcony': has_balcony,
                'has_suite': has_suite,
                'has_elevator': has_elevator,
                'has_pool': has_pool,
                'has_parking': has_parking,
                'sort_by': sort_by,
                'sort_order': sort_order
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Erro interno do servidor'}), 500

@search_bp.route('/lands', methods=['GET'])
def search_lands():
    """Busca avançada de terrenos/lotes"""
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 12, type=int)
        
        # Parâmetros de busca
        search = request.args.get('search', '').strip()
        zoning = request.args.get('zoning', '').strip()
        area_min = request.args.get('area_min', type=float)
        area_max = request.args.get('area_max', type=float)
        price_min = request.args.get('price_min', type=float)
        price_max = request.args.get('price_max', type=float)
        city = request.args.get('city', '').strip()
        state = request.args.get('state', '').strip()
        featured = request.args.get('featured', type=bool)
        
        # Filtros específicos de terrenos
        has_water = request.args.get('has_water', type=bool)
        has_electricity = request.args.get('has_electricity', type=bool)
        has_sewage = request.args.get('has_sewage', type=bool)
        has_paving = request.args.get('has_paving', type=bool)
        financing_available = request.args.get('financing_available', type=bool)
        
        # Ordenação
        sort_by = request.args.get('sort_by', 'created_at')  # price, area, created_at, views
        sort_order = request.args.get('sort_order', 'desc')  # asc, desc
        
        # Query base
        query = Land.query.filter_by(is_active=True)
        
        # Filtros de texto
        if search:
            search_filter = or_(
                Land.title.ilike(f'%{search}%'),
                Land.description.ilike(f'%{search}%'),
                Land.distances_notes.ilike(f'%{search}%')
            )
            query = query.filter(search_filter)
        
        if zoning:
            query = query.filter(Land.zoning == zoning)
        
        # Filtros numéricos
        if area_min:
            query = query.filter(Land.total_area_sqm >= area_min)
        if area_max:
            query = query.filter(Land.total_area_sqm <= area_max)
        
        if price_min:
            query = query.filter(Land.price_total >= price_min)
        if price_max:
            query = query.filter(Land.price_total <= price_max)
        
        # Filtros específicos
        if has_water is not None:
            query = query.filter(Land.has_water == has_water)
        if has_electricity is not None:
            query = query.filter(Land.has_electricity == has_electricity)
        if has_sewage is not None:
            query = query.filter(Land.has_sewage == has_sewage)
        if has_paving is not None:
            query = query.filter(Land.has_paving == has_paving)
        if financing_available is not None:
            query = query.filter(Land.financing_available == financing_available)
        
        if featured is not None:
            query = query.filter(Land.is_featured == featured)
        
        # Filtros de localização
        if city or state:
            query = query.join(Company)
            if city:
                query = query.filter(Company.city.ilike(f'%{city}%'))
            if state:
                query = query.filter(Company.state == state)
        
        # Buscar todos os terrenos que atendem aos filtros
        lands = query.all()
        
        # Converter para dict
        lands_dict = [land.to_dict() for land in lands]
        
        # Aplicar ordenação inteligente com rodízio diário
        result = smart_sort_and_paginate(
            ads=lands_dict,
            completeness_calculator=calculate_land_completeness,
            page=page,
            per_page=per_page
        )
        
        return jsonify({
            'lands': result['items'],
            'pagination': result['pagination'],
            'filters_applied': {
                'search': search,
                'zoning': zoning,
                'area_min': area_min,
                'area_max': area_max,
                'price_min': price_min,
                'price_max': price_max,
                'city': city,
                'state': state,
                'featured': featured,
                'has_water': has_water,
                'has_electricity': has_electricity,
                'has_sewage': has_sewage,
                'has_paving': has_paving,
                'financing_available': financing_available,
                'sort_by': sort_by,
                'sort_order': sort_order
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Erro interno do servidor'}), 500
