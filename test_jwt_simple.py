#!/usr/bin/env python3
"""
Teste muito simples do JWT
"""

import jwt
from datetime import datetime, timedelta

def test_jwt_direct():
    """Teste direto do PyJWT"""
    
    print("🧪 Teste direto do PyJWT...")
    
    # Dados do token
    payload = {
        'sub': '3',  # String como subject
        'iat': datetime.utcnow(),
        'exp': datetime.utcnow() + timedelta(hours=24),
        'type': 'user'
    }
    
    secret = 'jwt-secret-change-in-production'
    
    try:
        # Criar token
        token = jwt.encode(payload, secret, algorithm='HS256')
        print(f"✅ Token criado: {token[:50]}...")
        
        # Decodificar token
        decoded = jwt.decode(token, secret, algorithms=['HS256'])
        print(f"✅ Token decodificado: {decoded}")
        
        return token
        
    except Exception as e:
        print(f"❌ Erro: {e}")
        return None

def test_flask_jwt():
    """Teste com Flask-JWT-Extended"""
    
    print("\n🧪 Teste com Flask-JWT-Extended...")
    
    try:
        from flask import Flask
        from flask_jwt_extended import JWTManager, create_access_token
        
        app = Flask(__name__)
        app.config['JWT_SECRET_KEY'] = 'jwt-secret-change-in-production'
        app.config['JWT_ALGORITHM'] = 'HS256'
        
        jwt_manager = JWTManager(app)
        
        with app.app_context():
            # Criar token com string
            token = create_access_token(identity='3')
            print(f"✅ Token Flask-JWT criado: {token[:50]}...")
            
            # Decodificar
            from flask_jwt_extended import decode_token
            decoded = decode_token(token)
            print(f"✅ Token Flask-JWT decodificado: {decoded}")
            
    except Exception as e:
        print(f"❌ Erro Flask-JWT: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    test_jwt_direct()
    test_flask_jwt()
