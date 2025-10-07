#!/usr/bin/env python3
"""
Script para fazer backup do banco de dados MySQL local
Uso: python backup_database.py
"""

import subprocess
import os
from datetime import datetime

def backup_database():
    """Faz backup do banco de dados veiculos"""
    
    # Configurações do banco
    db_name = 'veiculos'
    db_user = 'root'
    db_password = '12031994@lF'
    db_host = '127.0.0.1'
    db_port = '3306'
    
    # Caminho do mysqldump no Windows
    import platform
    if platform.system() == 'Windows':
        mysqldump_path = r'C:\Program Files\MySQL\MySQL Server 8.4\bin\mysqldump.exe'
        mysql_path = r'C:\Program Files\MySQL\MySQL Server 8.4\bin\mysql.exe'
    else:
        mysqldump_path = 'mysqldump'
        mysql_path = 'mysql'
    
    # Nome do arquivo de backup com timestamp
    timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
    backup_filename = f'backup_veiculos_{timestamp}.sql'
    
    print(f"🔄 Iniciando backup do banco '{db_name}'...")
    
    try:
        # Comando mysqldump
        cmd = [
            mysqldump_path,
            f'--host={db_host}',
            f'--port={db_port}',
            f'--user={db_user}',
            f'--password={db_password}',
            '--single-transaction',
            '--routines',
            '--triggers',
            '--add-drop-database',
            '--databases',
            db_name
        ]
        
        # Executar backup
        with open(backup_filename, 'w', encoding='utf-8') as backup_file:
            result = subprocess.run(cmd, stdout=backup_file, stderr=subprocess.PIPE, text=True)
        
        if result.returncode == 0:
            # Verificar tamanho do arquivo
            file_size = os.path.getsize(backup_filename)
            file_size_mb = file_size / (1024 * 1024)
            
            print(f"✅ Backup realizado com sucesso!")
            print(f"📁 Arquivo: {backup_filename}")
            print(f"📊 Tamanho: {file_size_mb:.2f} MB")
            
            # Criar versão comprimida
            compressed_filename = f'backup_veiculos_{timestamp}.sql.gz'
            print(f"🗜️  Comprimindo arquivo...")
            
            compress_cmd = ['gzip', '-c', backup_filename]
            with open(compressed_filename, 'wb') as compressed_file:
                subprocess.run(compress_cmd, stdout=compressed_file)
            
            compressed_size = os.path.getsize(compressed_filename)
            compressed_size_mb = compressed_size / (1024 * 1024)
            
            print(f"✅ Arquivo comprimido criado!")
            print(f"📁 Arquivo: {compressed_filename}")
            print(f"📊 Tamanho: {compressed_size_mb:.2f} MB")
            print(f"💾 Economia: {((file_size - compressed_size) / file_size * 100):.1f}%")
            
        else:
            print(f"❌ Erro no backup:")
            print(result.stderr)
            
    except FileNotFoundError:
        print("❌ Erro: mysqldump não encontrado.")
        print("💡 Certifique-se de que o MySQL está instalado e no PATH.")
        
    except Exception as e:
        print(f"❌ Erro inesperado: {e}")

def restore_database(backup_file):
    """Restaura backup do banco de dados"""
    
    if not os.path.exists(backup_file):
        print(f"❌ Arquivo de backup não encontrado: {backup_file}")
        return
    
    db_name = 'veiculos'
    db_user = 'root'
    db_password = '12031994@lF'
    db_host = '127.0.0.1'
    db_port = '3306'
    
    print(f"🔄 Restaurando backup '{backup_file}' para o banco '{db_name}'...")
    
    try:
        # Caminho do mysql no Windows
        import platform
        if platform.system() == 'Windows':
            mysql_path = r'C:\Program Files\MySQL\MySQL Server 8.4\bin\mysql.exe'
        else:
            mysql_path = 'mysql'
            
        # Comando mysql para restaurar
        cmd = [
            mysql_path,
            f'--host={db_host}',
            f'--port={db_port}',
            f'--user={db_user}',
            f'--password={db_password}'
        ]
        
        with open(backup_file, 'r', encoding='utf-8') as backup_file_obj:
            result = subprocess.run(cmd, stdin=backup_file_obj, stderr=subprocess.PIPE, text=True)
        
        if result.returncode == 0:
            print(f"✅ Backup restaurado com sucesso!")
        else:
            print(f"❌ Erro na restauração:")
            print(result.stderr)
            
    except Exception as e:
        print(f"❌ Erro inesperado: {e}")

if __name__ == '__main__':
    import sys
    
    if len(sys.argv) > 1 and sys.argv[1] == 'restore':
        if len(sys.argv) < 3:
            print("❌ Uso: python backup_database.py restore <arquivo_backup>")
            sys.exit(1)
        restore_database(sys.argv[2])
    else:
        backup_database()
