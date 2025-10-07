from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
import os

def add_user_logo():
    """Adiciona campo logo_url para usuários"""
    from models import db
    
    # Adicionar coluna logo_url na tabela users
    db.engine.execute("ALTER TABLE users ADD COLUMN logo_url VARCHAR(500)")
    
    print("Campo logo_url adicionado à tabela users com sucesso!")

if __name__ == "__main__":
    add_user_logo()
