#!/usr/bin/env python3
"""
Script de instalação para a plataforma de veículos com MySQL
"""

import subprocess
import sys
import os

def run_command(command, description):
    """Executa um comando e mostra o resultado"""
    print(f"\n🔄 {description}...")
    try:
        result = subprocess.run(command, shell=True, check=True, capture_output=True, text=True)
        print(f"✅ {description} concluído!")
        return True
    except subprocess.CalledProcessError as e:
        print(f"❌ Erro ao {description.lower()}:")
        print(f"   {e.stderr}")
        return False

def check_mysql():
    """Verifica se o MySQL está rodando"""
    try:
        result = subprocess.run(["mysql", "--version"], capture_output=True, text=True)
        print(f"✅ MySQL encontrado: {result.stdout.strip()}")
        return True
    except:
        print("❌ MySQL não encontrado ou não está rodando")
        print("💡 Certifique-se de que o MySQL está instalado e rodando")
        return False

def install_python_packages():
    """Instala pacotes Python necessários"""
    packages = [
        "flask",
        "flask-sqlalchemy", 
        "flask-migrate",
        "flask-jwt-extended",
        "flask-cors",
        "flask-limiter",
        "werkzeug",
        "python-dotenv",
        "pymysql",
        "cryptography",
        "pillow",
        "bcrypt"
    ]
    
    print("📦 Instalando dependências Python...")
    
    for package in packages:
        if not run_command(f"pip install {package}", f"Instalando {package}"):
            print(f"⚠️ Tentando instalar {package} com --user...")
            if not run_command(f"pip install --user {package}", f"Instalando {package} (--user)"):
                print(f"❌ Falha ao instalar {package}")
                return False
    
    return True

def install_node_packages():
    """Instala pacotes Node.js necessários"""
    if not run_command("npm install", "Instalando dependências Node.js"):
        print("⚠️ Tentando instalar com --force...")
        if not run_command("npm install --force", "Instalando dependências Node.js (--force)"):
            return False
    
    return True

def setup_database():
    """Configura o banco de dados MySQL"""
    print("\n🗄️ Configurando banco de dados MySQL...")
    
    if not run_command("python setup_mysql.py", "Configurando MySQL"):
        print("⚠️ Falha na configuração automática do MySQL")
        print("💡 Configure manualmente:")
        print("   1. Abra o MySQL")
        print("   2. Execute: CREATE DATABASE veiculos;")
        print("   3. Edite o arquivo .env com suas credenciais")
        return False
    
    return True

def main():
    """Função principal"""
    print("🚗 Instalação - Plataforma de Veículos com MySQL")
    print("=" * 60)
    
    # Verificar Python
    try:
        version = subprocess.run([sys.executable, "--version"], capture_output=True, text=True)
        print(f"✅ Python encontrado: {version.stdout.strip()}")
    except:
        print("❌ Python não encontrado. Instale o Python 3.8+ primeiro.")
        return
    
    # Verificar Node.js
    try:
        version = subprocess.run(["node", "--version"], capture_output=True, text=True)
        print(f"✅ Node.js encontrado: {version.stdout.strip()}")
    except:
        print("❌ Node.js não encontrado. Instale o Node.js 16+ primeiro.")
        return
    
    # Verificar MySQL
    if not check_mysql():
        print("\n💡 Para instalar o MySQL:")
        print("   - Windows: Baixe do site oficial do MySQL")
        print("   - Linux: sudo apt install mysql-server")
        print("   - Mac: brew install mysql")
        return
    
    print("\n📦 Instalando dependências...")
    
    # Instalar dependências Python
    if not install_python_packages():
        print("\n❌ Falha na instalação das dependências Python")
        print("💡 Tente executar manualmente:")
        print("   pip install flask flask-sqlalchemy flask-migrate flask-jwt-extended flask-cors pymysql")
        return
    
    # Instalar dependências Node.js
    if not install_node_packages():
        print("\n❌ Falha na instalação das dependências Node.js")
        print("💡 Tente executar manualmente:")
        print("   npm install")
        return
    
    # Configurar banco de dados
    setup_database()
    
    print("\n🎉 Instalação concluída com sucesso!")
    print("\n📋 Como executar:")
    print("1. Backend: python app.py")
    print("2. Frontend: npm start")
    print("3. Acesse: http://localhost:3000")
    
    print("\n🔑 Para criar dados de exemplo:")
    print("   python init_db.py")
    
    print("\n💡 Se houver problemas de conexão com MySQL:")
    print("   1. Verifique se o MySQL está rodando")
    print("   2. Edite o arquivo .env com suas credenciais")
    print("   3. Teste a conexão: mysql -u root -p")

if __name__ == "__main__":
    main()
