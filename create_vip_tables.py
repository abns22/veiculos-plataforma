#!/usr/bin/env python3
# -*- coding: utf-8 -*-

from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager
from flask_cors import CORS
import os

# Configurar Flask
app = Flask(__name__)
app.config['SECRET_KEY'] = 'sua-chave-secreta-aqui'
app.config['JWT_SECRET_KEY'] = 'jwt-secret-string'
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = False

# Configurar banco de dados
app.config['SQLALCHEMY_DATABASE_URI'] = 'mysql+pymysql://root:123456@localhost/veiculos_db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# Inicializar extensões
db = SQLAlchemy(app)
jwt = JWTManager(app)
CORS(app)

# Importar modelos
from models_vip import VIPPlan, UserCoins, VIPSubscription, HighlightedAd, Transaction, CoinPackage

def create_vip_tables():
    """Criar tabelas VIP no banco de dados"""
    try:
        with app.app_context():
            # Criar todas as tabelas VIP
            db.create_all()
            print("✅ Tabelas VIP criadas com sucesso!")
            
            # Verificar se as tabelas foram criadas
            from sqlalchemy import inspect
            inspector = inspect(db.engine)
            tables = inspector.get_table_names()
            vip_tables = [t for t in tables if 'vip' in t or 'coin' in t or 'highlight' in t or 'transaction' in t]
            print(f"📋 Tabelas VIP encontradas: {vip_tables}")
            
            # Criar plano VIP padrão se não existir
            vip_plan = VIPPlan.query.filter_by(is_active=True).first()
            if not vip_plan:
                vip_plan = VIPPlan(
                    name='Plano VIP',
                    price=69.90,
                    coins_included=5,
                    benefits='Selo Premium em todos os anúncios,5 moedas de destaque por mês,Preço especial: R$ 14,90 por moeda adicional,Suporte prioritário',
                    is_active=True
                )
                db.session.add(vip_plan)
                db.session.commit()
                print("✅ Plano VIP padrão criado!")
            
            return True
            
    except Exception as e:
        print(f"❌ Erro ao criar tabelas VIP: {e}")
        return False

if __name__ == '__main__':
    print("🚀 Criando tabelas VIP...")
    if create_vip_tables():
        print("✅ Configuração VIP concluída!")
    else:
        print("❌ Falha na configuração VIP!")

