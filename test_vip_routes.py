#!/usr/bin/env python3
"""
Teste das rotas VIP
"""

import requests
import json

def test_vip_routes():
    """Testar rotas VIP"""
    base_url = 'http://localhost:5000/api/vip'
    
    print("🧪 Testando rotas VIP...")
    
    # Testar rota de plano VIP
    try:
        response = requests.get(f'{base_url}/plan')
        print(f"📋 GET /plan - Status: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"   ✅ Plano: {data.get('name')} - R$ {data.get('price')}")
        else:
            print(f"   ❌ Erro: {response.text}")
    except Exception as e:
        print(f"   ❌ Erro de conexão: {e}")
    
    # Testar rota de pacotes
    try:
        response = requests.get(f'{base_url}/packages')
        print(f"💰 GET /packages - Status: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"   ✅ Pacotes: {len(data)}")
        else:
            print(f"   ❌ Erro: {response.text}")
    except Exception as e:
        print(f"   ❌ Erro de conexão: {e}")
    
    # Testar rota de compra de moedas (sem autenticação)
    try:
        data = {'quantity': 1}
        response = requests.post(f'{base_url}/purchase-coins', json=data)
        print(f"💳 POST /purchase-coins - Status: {response.status_code}")
        if response.status_code == 401:
            print("   ✅ Rota existe (erro de autenticação esperado)")
        else:
            print(f"   ❌ Erro: {response.text}")
    except Exception as e:
        print(f"   ❌ Erro de conexão: {e}")
    
    # Testar rota de assinatura VIP (sem autenticação)
    try:
        data = {'vipPlanId': 1}
        response = requests.post(f'{base_url}/subscribe-vip', json=data)
        print(f"👑 POST /subscribe-vip - Status: {response.status_code}")
        if response.status_code == 401:
            print("   ✅ Rota existe (erro de autenticação esperado)")
        else:
            print(f"   ❌ Erro: {response.text}")
    except Exception as e:
        print(f"   ❌ Erro de conexão: {e}")

if __name__ == '__main__':
    test_vip_routes()
