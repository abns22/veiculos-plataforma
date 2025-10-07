#!/usr/bin/env python3
"""
Script para configurar o banco de dados MySQL
"""

import pymysql
import os
from dotenv import load_dotenv

def create_database():
    """Cria o banco de dados se não existir"""
    load_dotenv()
    
    # Configurações do MySQL
    host = 'localhost'
    port = 3306
    user = 'root'  # ou seu usuário MySQL
    password = 'password'  # ou sua senha MySQL
    database = 'veiculos'
    
    try:
        # Conectar ao MySQL (sem especificar banco)
        connection = pymysql.connect(
            host=host,
            port=port,
            user=user,
            password=password,
            charset='utf8mb4'
        )
        
        cursor = connection.cursor()
        
        # Criar banco de dados se não existir
        cursor.execute(f"CREATE DATABASE IF NOT EXISTS {database} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci")
        print(f"✅ Banco de dados '{database}' criado/verificado com sucesso!")
        
        # Criar arquivo .env se não existir
        if not os.path.exists('.env'):
            env_content = f"""# Configurações do Flask
SECRET_KEY=dev-secret-key-change-in-production
JWT_SECRET_KEY=jwt-secret-change-in-production

# Banco de Dados MySQL
DATABASE_URL=mysql+pymysql://{user}:{password}@localhost:3306/{database}

# Upload de Arquivos
UPLOAD_FOLDER=uploads
MAX_CONTENT_LENGTH=16777216

# Configurações de Desenvolvimento
FLASK_ENV=development
FLASK_DEBUG=True
"""
            with open('.env', 'w', encoding='utf-8') as f:
                f.write(env_content)
            print("✅ Arquivo .env criado com configurações do MySQL!")
        
        cursor.close()
        connection.close()
        
        return True
        
    except pymysql.Error as e:
        print(f"❌ Erro ao conectar com MySQL: {e}")
        print("\n💡 Verifique se:")
        print("1. MySQL está rodando")
        print("2. Usuário e senha estão corretos")
        print("3. Porta 3306 está disponível")
        return False

def main():
    print("🗄️ Configurando Banco de Dados MySQL")
    print("=" * 40)
    
    print("📋 Configurações padrão:")
    print("Host: localhost")
    print("Porta: 3306")
    print("Usuário: root")
    print("Senha: password")
    print("Banco: veiculos")
    
    print("\n⚠️ Se suas configurações forem diferentes, edite o arquivo .env após a criação")
    
    if create_database():
        print("\n🎉 Configuração do MySQL concluída!")
        print("\n📋 Próximos passos:")
        print("1. Execute: pip install -r requirements.txt")
        print("2. Execute: python app.py")
        print("3. Execute: python init_db.py (para criar dados de exemplo)")
    else:
        print("\n❌ Falha na configuração do MySQL")
        print("💡 Tente executar manualmente no MySQL:")
        print("   CREATE DATABASE veiculos CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;")

if __name__ == "__main__":
    main()
