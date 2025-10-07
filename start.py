#!/usr/bin/env python3
"""
Script para inicializar o projeto de veículos
"""

import os
import sys
import subprocess
import time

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

def check_python():
    """Verifica se o Python está instalado"""
    try:
        version = subprocess.run([sys.executable, "--version"], capture_output=True, text=True)
        print(f"✅ Python encontrado: {version.stdout.strip()}")
        return True
    except:
        print("❌ Python não encontrado. Instale o Python 3.8+ primeiro.")
        return False

def check_node():
    """Verifica se o Node.js está instalado"""
    try:
        version = subprocess.run(["node", "--version"], capture_output=True, text=True)
        print(f"✅ Node.js encontrado: {version.stdout.strip()}")
        return True
    except:
        print("❌ Node.js não encontrado. Instale o Node.js 16+ primeiro.")
        return False

def setup_backend():
    """Configura o backend Python"""
    print("\n🐍 Configurando Backend Python...")
    
    # Criar ambiente virtual se não existir
    if not os.path.exists("venv"):
        if not run_command(f"{sys.executable} -m venv venv", "Criando ambiente virtual"):
            return False
    
    # Ativar ambiente virtual e instalar dependências
    if os.name == 'nt':  # Windows
        activate_cmd = "venv\\Scripts\\activate"
        pip_cmd = "venv\\Scripts\\pip"
    else:  # Linux/Mac
        activate_cmd = "source venv/bin/activate"
        pip_cmd = "venv/bin/pip"
    
    if not run_command(f"{pip_cmd} install -r requirements.txt", "Instalando dependências Python"):
        return False
    
    # Criar arquivo .env se não existir
    if not os.path.exists(".env"):
        if os.path.exists("env.example"):
            run_command("copy env.example .env" if os.name == 'nt' else "cp env.example .env", "Criando arquivo .env")
    
    # Inicializar banco de dados
    if not run_command(f"{pip_cmd} install flask-migrate", "Instalando Flask-Migrate"):
        return False
    
    return True

def setup_frontend():
    """Configura o frontend React"""
    print("\n⚛️ Configurando Frontend React...")
    
    if not run_command("npm install", "Instalando dependências Node.js"):
        return False
    
    # Criar arquivo .env se não existir
    if not os.path.exists(".env"):
        if os.path.exists("env.example"):
            run_command("copy env.example .env" if os.name == 'nt' else "cp env.example .env", "Criando arquivo .env")
    
    return True

def main():
    """Função principal"""
    print("🚗 Inicializando Plataforma de Veículos")
    print("=" * 50)
    
    # Verificar dependências
    if not check_python():
        return
    if not check_node():
        return
    
    # Configurar backend
    if not setup_backend():
        print("\n❌ Falha na configuração do backend")
        return
    
    # Configurar frontend
    if not setup_frontend():
        print("\n❌ Falha na configuração do frontend")
        return
    
    print("\n🎉 Configuração concluída com sucesso!")
    print("\n📋 Próximos passos:")
    print("1. Execute 'python init_db.py' para criar dados de exemplo")
    print("2. Execute 'python app.py' para iniciar o backend")
    print("3. Execute 'npm start' para iniciar o frontend")
    print("4. Acesse http://localhost:3000 no seu navegador")
    
    print("\n🔑 Credenciais de exemplo:")
    print("Usuário: usuario1@email.com / 123456")
    print("Empresa: contato@autocentersp.com / 123456")

if __name__ == "__main__":
    main()
