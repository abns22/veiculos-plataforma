#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import requests
import json
from datetime import datetime, timedelta
import jwt

# Configurações
JWT_SECRET = 'jwt-secret-change-in-production'
API_BASE = 'http://localhost:5000'

def create_test_token():
    """Criar um token JWT válido para teste"""
    payload = {
        'sub': '1',  # ID do usuário como string
        'iat': datetime.utcnow(),
        'exp': datetime.utcnow() + timedelta(hours=24),
        'type': 'access'
    }
    
    token = jwt.encode(payload, JWT_SECRET, algorithm='HS256')
    return token

def test_purchase_coins():
    """Testar compra de moedas"""
    try:
        # Criar token
        token = create_test_token()
        print(f"Token criado: {token[:50]}...")
        
        # Headers
        headers = {
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {token}'
        }
        
        # Dados da compra
        data = {
            'amount': 19.90,
            'description': '1 moeda de destaque'
        }
        
        print(f"Testando compra de moedas...")
        print(f"URL: {API_BASE}/api/vip/purchase-coins")
        print(f"Data: {data}")
        
        # Fazer requisição
        response = requests.post(
            f'{API_BASE}/api/vip/purchase-coins',
            headers=headers,
            json=data
        )
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text}")
        
        if response.status_code == 200:
            result = response.json()
            print("✅ Sucesso!")
            print(f"Client Secret: {result.get('clientSecret', 'N/A')[:50]}...")
            print(f"Transaction ID: {result.get('transactionId', 'N/A')}")
            print(f"Amount: {result.get('amount', 'N/A')}")
        else:
            print("❌ Erro!")
            
    except Exception as e:
        print(f"❌ Erro: {e}")

if __name__ == '__main__':
    test_purchase_coins()
