#!/usr/bin/env python3
"""
Teste simples para verificar o JWT
"""

from app import app
from models import db, User
from flask_jwt_extended import create_access_token

def test_jwt():
    """Testar criação de JWT"""
    
    with app.app_context():
        print("🧪 Testando JWT...")
        
        # Buscar o usuário admin
        admin = User.query.filter_by(email='alfredo_gi@hotmail.com').first()
        
        if not admin:
            print("❌ Usuário admin não encontrado")
            return
        
        print(f"✅ Usuário encontrado: {admin.email}")
        
        # Testar criação de token com método antigo
        try:
            token_old = admin.generate_token()
            print(f"✅ Token criado com método do modelo: {token_old[:50]}...")
        except Exception as e:
            print(f"❌ Erro no método do modelo: {e}")
        
        # Testar criação de token direto
        try:
            token_direct = create_access_token(identity=admin.id)
            print(f"✅ Token criado diretamente: {token_direct[:50]}...")
        except Exception as e:
            print(f"❌ Erro na criação direta: {e}")

if __name__ == "__main__":
    test_jwt()
