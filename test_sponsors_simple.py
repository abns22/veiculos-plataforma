#!/usr/bin/env python3
"""
Teste simples para patrocinadores
"""

import requests
import json

def test_sponsors_simple():
    """Teste simples da API de patrocinadores"""
    
    base_url = 'http://localhost:5000/api'
    
    print("🧪 Teste Simples de Patrocinadores")
    print("=" * 40)
    
    # 1. Login
    login_data = {
        'email': 'alfredo_gi@hotmail.com',
        'password': 'icloudbz12031994@lF'
    }
    
    try:
        response = requests.post(f'{base_url}/auth/login/user', json=login_data)
        print(f"Login Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            token = data.get('token')
            print(f"✅ Token obtido: {token[:50]}...")
            
            # Testar criação sem token primeiro
            print("\n📝 Testando criação SEM token...")
            sponsor_data = {
                'name': 'Teste Patrocinador',
                'email': 'teste@patrocinador.com',
                'phone': '(11) 99999-9999',
                'website': 'https://teste.com',
                'description': 'Patrocinador de teste',
                'category': 'sponsor'
            }
            
            response_no_token = requests.post(f'{base_url}/sponsors', data=sponsor_data)
            print(f"Sem token - Status: {response_no_token.status_code}")
            print(f"Resposta: {response_no_token.text}")
            
            # Testar criação COM token
            print("\n🔐 Testando criação COM token...")
            headers = {'Authorization': f'Bearer {token}'}
            response_with_token = requests.post(f'{base_url}/sponsors', data=sponsor_data, headers=headers)
            print(f"Com token - Status: {response_with_token.status_code}")
            print(f"Resposta: {response_with_token.text}")
            
        else:
            print(f"❌ Erro no login: {response.text}")
            
    except Exception as e:
        print(f"❌ Erro: {e}")

if __name__ == "__main__":
    test_sponsors_simple()
