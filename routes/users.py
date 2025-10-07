from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, User, Vehicle, RealEstate, Land

users_bp = Blueprint('users', __name__)

@users_bp.route('/<int:user_id>/stats', methods=['GET'])
def get_user_stats(user_id):
    """Obter estatísticas de anúncios de um usuário"""
    try:
        user = User.query.get_or_404(user_id)
        
        if not user.is_active:
            return jsonify({'error': 'Usuário não encontrado'}), 404
        
        # Contar anúncios ativos por tipo
        active_vehicles = Vehicle.query.filter_by(user_id=user_id, is_active=True).count()
        active_properties = RealEstate.query.filter_by(user_id=user_id, is_active=True).count()
        active_lands = Land.query.filter_by(user_id=user_id, is_active=True).count()
        
        total_active = active_vehicles + active_properties + active_lands
        
        return jsonify({
            'user_id': user_id,
            'user_name': user.name,
            'stats': {
                'total_active_ads': total_active,
                'vehicles': active_vehicles,
                'properties': active_properties,
                'lands': active_lands
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Erro interno do servidor'}), 500
