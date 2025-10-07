#!/usr/bin/env python3
# -*- coding: utf-8 -*-

from flask import Flask, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager
from flask_cors import CORS
import os

# Configurar Flask
app = Flask(__name__)
app.config['SECRET_KEY'] = 'sua-chave-secreta-aqui'
app.config['JWT_SECRET_KEY'] = 'jwt-secret-string'
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = False

# Configurar SQLite (temporário para teste)
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///veiculos_test.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# Inicializar extensões
db = SQLAlchemy(app)
jwt = JWTManager(app)
CORS(app)

# Importar e registrar blueprints
from routes.vip import vip_bp
app.register_blueprint(vip_bp, url_prefix='/api/vip')

# Rota de teste
@app.route('/')
def index():
    return jsonify({
        'message': 'Servidor funcionando!',
        'endpoints': [
            'GET /api/vip/plan - Obter plano VIP',
            'GET /api/vip/coins - Obter moedas do usuário',
            'POST /api/vip/purchase-coins - Comprar moedas',
            'POST /api/vip/subscribe-vip - Assinar VIP'
        ]
    })

if __name__ == '__main__':
    print("🚀 Iniciando servidor com SQLite...")
    with app.app_context():
        db.create_all()
        print("✅ Banco de dados criado!")
    app.run(debug=True, port=5000)

