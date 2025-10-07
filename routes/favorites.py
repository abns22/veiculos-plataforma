from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, Favorite, Vehicle, User

favorites_bp = Blueprint('favorites', __name__)

@favorites_bp.route('/', methods=['GET'])
@jwt_required()
def get_user_favorites():
    """Obter favoritos do usuário"""
    try:
        identity = get_jwt_identity()
        
        # Verificar se é usuário (não empresa)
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
        
        favorites = Favorite.query.filter_by(user_id=user_id).order_by(
            Favorite.created_at.desc()
        ).paginate(
            page=page, per_page=per_page, error_out=False
        )
        
        return jsonify({
            'favorites': [favorite.to_dict() for favorite in favorites.items],
            'pagination': {
                'page': page,
                'per_page': per_page,
                'total': favorites.total,
                'pages': favorites.pages,
                'has_next': favorites.has_next,
                'has_prev': favorites.has_prev
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Erro interno do servidor'}), 500

@favorites_bp.route('/<int:vehicle_id>', methods=['POST'])
@jwt_required()
def add_favorite(vehicle_id):
    """Adicionar veículo aos favoritos"""
    try:
        identity = get_jwt_identity()
        
        # Verificar se é usuário (não empresa)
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
        
        # Verificar se o veículo existe e está ativo
        vehicle = Vehicle.query.get_or_404(vehicle_id)
        if not vehicle.is_active:
            return jsonify({'error': 'Veículo não encontrado'}), 404
        
        # Verificar se já está nos favoritos
        existing_favorite = Favorite.query.filter_by(
            user_id=user_id, 
            vehicle_id=vehicle_id
        ).first()
        
        if existing_favorite:
            return jsonify({'error': 'Veículo já está nos favoritos'}), 409
        
        # Adicionar aos favoritos
        favorite = Favorite(
            user_id=user_id,
            vehicle_id=vehicle_id
        )
        
        db.session.add(favorite)
        db.session.commit()
        
        return jsonify({
            'message': 'Veículo adicionado aos favoritos',
            'favorite': favorite.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Erro interno do servidor'}), 500

@favorites_bp.route('/<int:vehicle_id>', methods=['DELETE'])
@jwt_required()
def remove_favorite(vehicle_id):
    """Remover veículo dos favoritos"""
    try:
        identity = get_jwt_identity()
        
        # Verificar se é usuário (não empresa)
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
        
        # Buscar favorito
        favorite = Favorite.query.filter_by(
            user_id=user_id, 
            vehicle_id=vehicle_id
        ).first()
        
        if not favorite:
            return jsonify({'error': 'Veículo não está nos favoritos'}), 404
        
        db.session.delete(favorite)
        db.session.commit()
        
        return jsonify({'message': 'Veículo removido dos favoritos'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Erro interno do servidor'}), 500

@favorites_bp.route('/<int:vehicle_id>/status', methods=['GET'])
@jwt_required()
def check_favorite_status(vehicle_id):
    """Verificar se um veículo está nos favoritos do usuário"""
    try:
        identity = get_jwt_identity()
        
        # Verificar se é usuário (não empresa)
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
        
        # Verificar se o veículo existe
        vehicle = Vehicle.query.get_or_404(vehicle_id)
        
        # Verificar se está nos favoritos
        favorite = Favorite.query.filter_by(
            user_id=user_id, 
            vehicle_id=vehicle_id
        ).first()
        
        return jsonify({
            'is_favorite': favorite is not None,
            'vehicle_id': vehicle_id
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Erro interno do servidor'}), 500

@favorites_bp.route('/bulk', methods=['POST'])
@jwt_required()
def bulk_favorites():
    """Operações em lote com favoritos"""
    try:
        identity = get_jwt_identity()
        
        # Verificar se é usuário (não empresa)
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
        data = request.get_json()
        
        action = data.get('action')  # 'add' ou 'remove'
        vehicle_ids = data.get('vehicle_ids', [])
        
        if action not in ['add', 'remove']:
            return jsonify({'error': 'Ação inválida'}), 400
        
        if not vehicle_ids:
            return jsonify({'error': 'Lista de veículos vazia'}), 400
        
        results = []
        
        for vehicle_id in vehicle_ids:
            try:
                # Verificar se o veículo existe
                vehicle = Vehicle.query.get(vehicle_id)
                if not vehicle or not vehicle.is_active:
                    results.append({
                        'vehicle_id': vehicle_id,
                        'success': False,
                        'error': 'Veículo não encontrado'
                    })
                    continue
                
                if action == 'add':
                    # Verificar se já está nos favoritos
                    existing = Favorite.query.filter_by(
                        user_id=user_id, 
                        vehicle_id=vehicle_id
                    ).first()
                    
                    if existing:
                        results.append({
                            'vehicle_id': vehicle_id,
                            'success': False,
                            'error': 'Já está nos favoritos'
                        })
                    else:
                        favorite = Favorite(user_id=user_id, vehicle_id=vehicle_id)
                        db.session.add(favorite)
                        results.append({
                            'vehicle_id': vehicle_id,
                            'success': True
                        })
                
                elif action == 'remove':
                    favorite = Favorite.query.filter_by(
                        user_id=user_id, 
                        vehicle_id=vehicle_id
                    ).first()
                    
                    if favorite:
                        db.session.delete(favorite)
                        results.append({
                            'vehicle_id': vehicle_id,
                            'success': True
                        })
                    else:
                        results.append({
                            'vehicle_id': vehicle_id,
                            'success': False,
                            'error': 'Não está nos favoritos'
                        })
                        
            except Exception as e:
                results.append({
                    'vehicle_id': vehicle_id,
                    'success': False,
                    'error': 'Erro interno'
                })
        
        db.session.commit()
        
        return jsonify({
            'message': f'Operação {action} concluída',
            'results': results
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Erro interno do servidor'}), 500
