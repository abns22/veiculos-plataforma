#!/usr/bin/env python3
"""
Script para limpar administradores antigos e manter apenas o correto
"""

from app import app
from models import db, User

def cleanup_admins():
    """Remover administradores antigos e manter apenas alfredo_gi@hotmail.com"""
    
    with app.app_context():
        print("🧹 Limpando administradores antigos...")
        
        # Buscar todos os administradores
        admins = User.query.filter_by(is_admin=True).all()
        
        print(f"📋 Encontrados {len(admins)} usuário(s) administrador(es):")
        for admin in admins:
            print(f"   - ID {admin.id}: {admin.email} ({admin.name})")
        
        # Manter apenas o administrador correto
        correct_admin = User.query.filter_by(email='alfredo_gi@hotmail.com').first()
        
        if not correct_admin:
            print("❌ Usuário 'alfredo_gi@hotmail.com' não encontrado!")
            return
        
        print(f"\n✅ Mantendo administrador: {correct_admin.email}")
        
        # Remover privilégios de admin dos outros
        removed_count = 0
        for admin in admins:
            if admin.email != 'alfredo_gi@hotmail.com':
                admin.is_admin = False
                removed_count += 1
                print(f"   - Removido admin: {admin.email}")
        
        if removed_count > 0:
            db.session.commit()
            print(f"\n✅ {removed_count} usuário(s) tiveram privilégios de admin removidos!")
        else:
            print("\n✅ Nenhuma alteração necessária - apenas um administrador correto!")
        
        # Verificar resultado final
        final_admins = User.query.filter_by(is_admin=True).all()
        print(f"\n📊 Resultado final: {len(final_admins)} administrador(es)")
        for admin in final_admins:
            print(f"   - {admin.email} ({admin.name})")

def test_admin_login():
    """Testar login do administrador"""
    
    with app.app_context():
        print("\n🔐 Testando login do administrador...")
        
        admin = User.query.filter_by(email='alfredo_gi@hotmail.com').first()
        
        if not admin:
            print("❌ Usuário administrador não encontrado!")
            return
        
        # Testar senha
        password = 'icloudbz12031994@lF'
        if admin.check_password(password):
            print("✅ Senha está correta!")
            print(f"✅ Login funcionará com: {admin.email}")
        else:
            print("❌ Senha incorreta!")
            print("⚠️ Você pode precisar atualizar a senha")

if __name__ == "__main__":
    print("🗄️ Limpeza de Administradores")
    print("=" * 40)
    
    cleanup_admins()
    test_admin_login()
    
    print("\n✅ Limpeza concluída!")
    print("\n🔑 Credenciais do Administrador:")
    print("   Email: alfredo_gi@hotmail.com")
    print("   Senha: icloudbz12031994@lF")
