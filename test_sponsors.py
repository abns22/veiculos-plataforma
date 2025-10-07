#!/usr/bin/env python3
"""
Script para testar a funcionalidade de patrocinadores
"""

import requests
import json
from app import app
from models import db, Sponsor, User
from werkzeug.security import generate_password_hash

def test_sponsors_api():
    """Testar a API de patrocinadores"""
    
    base_url = 'http://localhost:5000/api'
    
    print("🧪 Testando API de Patrocinadores")
    print("=" * 40)
    
    # 1. Testar se o servidor está rodando
    try:
        response = requests.get(f'{base_url}/health', timeout=5)
        if response.status_code == 200:
            print("✅ Servidor está rodando")
        else:
            print("❌ Servidor não está respondendo corretamente")
            return
    except requests.exceptions.RequestException as e:
        print(f"❌ Erro ao conectar com o servidor: {e}")
        print("💡 Certifique-se de que o servidor está rodando: python app.py")
        return
    
    # 2. Fazer login como admin
    print("\n🔐 Fazendo login como administrador...")
    login_data = {
        'email': 'alfredo_gi@hotmail.com',
        'password': 'icloudbz12031994@lF'
    }
    
    try:
        response = requests.post(f'{base_url}/auth/login/user', json=login_data)
        if response.status_code == 200:
            token = response.json().get('token')
            headers = {'Authorization': f'Bearer {token}'}
            print("✅ Login realizado com sucesso")
        else:
            print(f"❌ Erro no login: {response.status_code}")
            print(f"Resposta: {response.text}")
            return
    except Exception as e:
        print(f"❌ Erro no login: {e}")
        return
    
    # 3. Testar listagem de patrocinadores
    print("\n📋 Testando listagem de patrocinadores...")
    try:
        response = requests.get(f'{base_url}/sponsors', headers=headers)
        if response.status_code == 200:
            sponsors = response.json().get('sponsors', [])
            print(f"✅ Listagem funcionando - {len(sponsors)} patrocinador(es) encontrado(s)")
        else:
            print(f"❌ Erro na listagem: {response.status_code}")
            print(f"Resposta: {response.text}")
    except Exception as e:
        print(f"❌ Erro na listagem: {e}")
    
    # 4. Testar criação de patrocinador
    print("\n➕ Testando criação de patrocinador...")
    
    # Dados do patrocinador de teste
    sponsor_data = {
        'name': 'Teste Patrocinador',
        'email': 'teste@patrocinador.com',
        'phone': '(11) 99999-9999',
        'website': 'https://teste.com',
        'description': 'Patrocinador de teste',
        'category': 'sponsor'
    }
    
    try:
        response = requests.post(f'{base_url}/sponsors', data=sponsor_data, headers=headers)
        print(f"Status: {response.status_code}")
        print(f"Resposta: {response.text}")
        
        if response.status_code == 201:
            print("✅ Patrocinador criado com sucesso")
        elif response.status_code == 422:
            print("❌ Erro de validação (422)")
            try:
                error_data = response.json()
                print(f"Detalhes do erro: {error_data}")
            except:
                print("Não foi possível parsear o erro")
        else:
            print(f"❌ Erro inesperado: {response.status_code}")
            
    except Exception as e:
        print(f"❌ Erro na criação: {e}")

def check_database_sponsors():
    """Verificar patrocinadores no banco de dados"""
    
    with app.app_context():
        print("\n🗄️ Verificando patrocinadores no banco de dados...")
        
        sponsors = Sponsor.query.all()
        print(f"📊 Total de patrocinadores: {len(sponsors)}")
        
        for sponsor in sponsors:
            print(f"   - ID {sponsor.id}: {sponsor.name} ({sponsor.email})")
            print(f"     Ativo: {sponsor.is_active}, Categoria: {sponsor.category}")

if __name__ == "__main__":
    print("🚀 Iniciando testes de patrocinadores...")
    
    # Verificar banco de dados primeiro
    check_database_sponsors()
    
    # Testar API
    test_sponsors_api()
    
    print("\n✅ Testes concluídos!")
