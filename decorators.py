from flask import g, jsonify
from functools import wraps
from flask_jwt_extended import get_jwt_identity, verify_jwt_in_request
from models import User

def admin_required(f):
    """Decorator para verificar se o usuário é admin"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        verify_jwt_in_request()
        identity = get_jwt_identity()
        user_id = int(identity) if identity else None
        user = User.query.get(user_id)
        
        if not user or not user.is_admin:
            return jsonify({'error': 'Acesso não autorizado'}), 403
        return f(*args, **kwargs)
    return decorated_function

def specific_admin_required(f):
    """Decorator para verificar se o usuário é o admin específico (alfredo_gi@hotmail.com)"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        verify_jwt_in_request()
        identity = get_jwt_identity()
        user_id = int(identity) if identity else None
        user = User.query.get(user_id)
        
        # Primeiro verificamos se é admin
        if not user or not user.is_admin:
            return jsonify({'error': 'Acesso não autorizado'}), 403
            
        # Depois verificamos se é o admin específico (alfredo_gi@hotmail.com)
        if user.email != 'alfredo_gi@hotmail.com':
            return jsonify({'error': 'Apenas o administrador autorizado pode acessar este recurso'}), 403
            
        return f(*args, **kwargs)
    return decorated_function