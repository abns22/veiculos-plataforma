#!/usr/bin/env python3
# -*- coding: utf-8 -*-

from flask import Flask, jsonify, request
from flask_cors import CORS
import stripe

# Configurar Stripe
stripe.api_key = 'sk_test_51S8W9yBovXXucFcUklSYFGnbzz5uo4af90gUttMaUlraEWrOVhBmoRiQKG8rdihWuaYsMb8MLuqBIJGE9PJiblZZ00Sr5X5ixv'

# Configurar Flask
app = Flask(__name__)
CORS(app)

@app.route('/')
def index():
    return jsonify({
        'message': 'Servidor Stripe funcionando!',
        'stripe_configured': True
    })

@app.route('/api/vip/plan', methods=['GET'])
def get_vip_plan():
    """Obter plano VIP"""
    try:
        return jsonify({
            'id': 1,
            'name': 'Plano VIP',
            'price': 69.90,
            'coinsIncluded': 5,
            'benefits': [
                'Selo Premium em todos os anúncios',
                '5 moedas de destaque por mês',
                'Preço especial: R$ 14,90 por moeda adicional',
                'Suporte prioritário'
            ],
            'isActive': True
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/vip/purchase-coins', methods=['POST'])
def purchase_coins():
    """Comprar moedas"""
    try:
        data = request.get_json()
        amount = data.get('amount', 0)
        
        # Criar Payment Intent com Stripe
        intent = stripe.PaymentIntent.create(
            amount=int(amount * 100),  # Stripe usa centavos
            currency='brl',
            metadata={'type': 'coin_purchase', 'amount': str(amount)}
        )
        
        return jsonify({
            'success': True,
            'client_secret': intent.client_secret,
            'message': 'Payment Intent criado com sucesso!'
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/vip/subscribe-vip', methods=['POST'])
def subscribe_vip():
    """Assinar VIP"""
    try:
        data = request.get_json()
        
        # Criar Payment Intent com Stripe
        intent = stripe.PaymentIntent.create(
            amount=6990,  # R$ 69,90 em centavos
            currency='brl',
            metadata={'type': 'vip_subscription'}
        )
        
        return jsonify({
            'success': True,
            'client_secret': intent.client_secret,
            'message': 'Payment Intent para VIP criado com sucesso!'
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    print("🚀 Iniciando servidor Stripe de teste...")
    print("✅ Stripe configurado!")
    app.run(debug=True, port=5000)

