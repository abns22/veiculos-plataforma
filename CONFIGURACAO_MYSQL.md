# 🗄️ Configuração MySQL - Suas Credenciais

## ✅ Suas Credenciais Identificadas

**Configurações do seu MySQL:**
- **Host:** 127.0.0.1
- **Porta:** 3306
- **Usuário:** root
- **Senha:** 12031994@lF
- **Banco:** veiculos

## 📋 Passos para Configurar

### 1. **No MySQL Workbench**

Execute este comando para criar o banco:

```sql
CREATE DATABASE veiculos CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. **Criar arquivo .env**

Crie um arquivo chamado `.env` na pasta do projeto com este conteúdo:

```env
# Configurações do Flask
SECRET_KEY=dev-secret-key-change-in-production
JWT_SECRET_KEY=jwt-secret-change-in-production

# Banco de Dados MySQL
DATABASE_URL=mysql+pymysql://root:12031994@lF@127.0.0.1:3306/veiculos

# Upload de Arquivos
UPLOAD_FOLDER=uploads
MAX_CONTENT_LENGTH=16777216

# Configurações de Desenvolvimento
FLASK_ENV=development
FLASK_DEBUG=True
```

### 3. **Testar Conexão**

Execute este comando Python para testar:

```python
import pymysql

try:
    connection = pymysql.connect(
        host='127.0.0.1',
        port=3306,
        user='root',
        password='12031994@lF',
        database='veiculos',
        charset='utf8mb4'
    )
    print("✅ Conexão com MySQL funcionando!")
    connection.close()
except Exception as e:
    print(f"❌ Erro: {e}")
```

### 4. **Executar o Projeto**

Depois de criar o arquivo `.env`:

```bash
python app.py
```

## 🔧 Solução de Problemas

### Se der erro de conexão:

1. **Verificar se MySQL está rodando:**
   ```bash
   net start mysql
   ```

2. **Testar conexão no MySQL Workbench:**
   - Host: 127.0.0.1
   - Port: 3306
   - Username: root
   - Password: 12031994@lF

3. **Verificar se banco existe:**
   ```sql
   SHOW DATABASES;
   ```

### Se der erro de Python:

1. **Reinstalar dependências:**
   ```bash
   pip install pymysql flask flask-sqlalchemy flask-jwt-extended flask-cors python-dotenv
   ```

2. **Usar Python global:**
   ```bash
   C:\Python313\python.exe -m pip install pymysql flask flask-sqlalchemy
   ```

## 📁 Estrutura Final

Seu projeto deve ter:
```
veiculos/
├── .env                    # ← Criar este arquivo
├── app.py
├── models.py
├── routes/
├── src/
└── ...
```

## 🎯 Próximos Passos

1. ✅ Criar banco `veiculos` no MySQL Workbench
2. ✅ Criar arquivo `.env` com suas credenciais
3. ✅ Testar conexão
4. ✅ Executar `python app.py`
5. ✅ Executar `python init_db.py` (para dados de exemplo)
6. ✅ Executar `npm start` (frontend)

---

🎉 **Com essas configurações, seu projeto deve funcionar perfeitamente!**


