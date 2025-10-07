#!/usr/bin/env python3
"""
Script para verificar e atualizar o usuário administrador
"""

from app import app
from models import db, User
from werkzeug.security import generate_password_hash

def check_and_update_admin():
    """Verificar e atualizar o usuário administrador"""
    
    with app.app_context():
        print("🔍 Verificando usuário administrador...")
        
        # Buscar todos os administradores
        admins = User.query.filter_by(is_admin=True).all()
        
        if not admins:
            print("❌ Nenhum usuário administrador encontrado!")
            return
        
        print(f"✅ Encontrados {len(admins)} usuário(s) administrador(es):")
        
        for admin in admins:
            print(f"   - ID: {admin.id}")
            print(f"   - Email: {admin.email}")
            print(f"   - Nome: {admin.name}")
            print(f"   - Ativo: {admin.is_active}")
            print(f"   - Criado em: {admin.created_at}")
            print("   " + "-" * 40)
        
        # Verificar se já existe o email específico
        alfredo_admin = User.query.filter_by(email='alfredo_gi@hotmail.com').first()
        
        if alfredo_admin:
            print("✅ Usuário 'alfredo_gi@hotmail.com' já existe!")
            print(f"   - É administrador: {alfredo_admin.is_admin}")
            print(f"   - Ativo: {alfredo_admin.is_active}")
            
            # Verificar se a senha está correta
            if alfredo_admin.check_password('icloudbz12031994@lF'):
                print("✅ Senha está correta!")
            else:
                print("⚠️ Senha precisa ser atualizada!")
                update = input("Deseja atualizar a senha? (s/n): ").lower().strip()
                if update == 's':
                    alfredo_admin.set_password('icloudbz12031994@lF')
                    db.session.commit()
                    print("✅ Senha atualizada com sucesso!")
        else:
            print("❌ Usuário 'alfredo_gi@hotmail.com' não encontrado!")
            
            # Perguntar se deve criar
            create = input("Deseja criar este usuário administrador? (s/n): ").lower().strip()
            if create == 's':
                # Remover outros administradores se existirem
                if len(admins) > 0:
                    remove_others = input("Remover outros administradores? (s/n): ").lower().strip()
                    if remove_others == 's':
                        for admin in admins:
                            admin.is_admin = False
                            print(f"   - Removido admin: {admin.email}")
                
                # Criar novo administrador
                new_admin = User(
                    email='alfredo_gi@hotmail.com',
                    name='Alfredo - Administrador',
                    phone='(11) 99999-0000',
                    is_admin=True,
                    is_active=True
                )
                new_admin.set_password('icloudbz12031994@lF')
                
                db.session.add(new_admin)
                db.session.commit()
                print("✅ Usuário administrador criado com sucesso!")

def list_all_users():
    """Listar todos os usuários"""
    
    with app.app_context():
        print("\n📋 Listando todos os usuários:")
        users = User.query.all()
        
        for user in users:
            admin_status = "👑 ADMIN" if user.is_admin else "👤 USER"
            active_status = "✅ Ativo" if user.is_active else "❌ Inativo"
            print(f"   {admin_status} | {active_status} | {user.email} | {user.name}")

if __name__ == "__main__":
    print("🗄️ Verificador de Usuário Administrador")
    print("=" * 50)
    
    check_and_update_admin()
    
    show_all = input("\nDeseja ver todos os usuários? (s/n): ").lower().strip()
    if show_all == 's':
        list_all_users()
    
    print("\n✅ Verificação concluída!")
