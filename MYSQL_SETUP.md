# 🗄️ Configuração do MySQL - Plataforma de Veículos

## ✅ Configuração com MySQL

Perfeito! Usar MySQL é uma excelente escolha. Aqui está como configurar:

### 🔧 Pré-requisitos

1. **MySQL instalado e rodando**
2. **Python 3.8+**
3. **Node.js 16+**

### 📋 Passo a Passo

#### 1. Verificar MySQL
```bash
# Verificar se MySQL está rodando
mysql --version

# Conectar ao MySQL
mysql -u root -p
```

#### 2. Instalação Automática (Recomendado)
```bash
python install_mysql.py
```

#### 3. Instalação Manual

**Instalar dependências Python:**
```bash
pip install flask flask-sqlalchemy flask-migrate flask-jwt-extended flask-cors pymysql cryptography python-dotenv
```

**Configurar banco de dados:**
```bash
python setup_mysql.py
```

**Instalar dependências Node.js:**
```bash
npm install
```

#### 4. Configuração do Banco

O script `setup_mysql.py` irá:
- Criar o banco `veiculos` se não existir
- Configurar charset UTF-8
- Criar arquivo `.env` com configurações

**Configurações padrão:**
- Host: localhost
- Porta: 3306
- Usuário: root
- Senha: password
- Banco: veiculos

#### 5. Personalizar Configurações

Se suas configurações forem diferentes, edite o arquivo `.env`:

```env
# Banco de Dados MySQL
DATABASE_URL=mysql+pymysql://seu_usuario:sua_senha@localhost:3306/veiculos
```

### 🚀 Executar o Projeto

#### 1. Iniciar Backend
```bash
python app.py
```
Backend rodará em: http://localhost:5000

#### 2. Iniciar Frontend
```bash
npm start
```
Frontend rodará em: http://localhost:3000

#### 3. Criar Dados de Exemplo
```bash
python init_db.py
```

### 🔑 Credenciais de Teste

**Usuários:**
- Email: `usuario1@email.com` | Senha: `123456`
- Email: `usuario2@email.com` | Senha: `123456`

**Empresas:**
- Email: `contato@autocentersp.com` | Senha: `123456`
- Email: `vendas@carrospremium.com` | Senha: `123456`

### 🛠️ Solução de Problemas

#### Erro de Conexão MySQL
```bash
# Verificar se MySQL está rodando
net start mysql  # Windows
sudo systemctl start mysql  # Linux

# Testar conexão
mysql -u root -p
```

#### Erro de Permissão
```sql
-- No MySQL, criar usuário se necessário
CREATE USER 'veiculos'@'localhost' IDENTIFIED BY 'senha123';
GRANT ALL PRIVILEGES ON veiculos.* TO 'veiculos'@'localhost';
FLUSH PRIVILEGES;
```

#### Erro de Charset
```sql
-- Verificar charset do banco
SHOW VARIABLES LIKE 'character_set%';

-- Alterar se necessário
ALTER DATABASE veiculos CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 📊 Estrutura do Banco

O sistema criará automaticamente as seguintes tabelas:
- `users` - Usuários
- `companies` - Empresas
- `vehicles` - Veículos
- `plans` - Planos de assinatura
- `contacts` - Contatos/Leads
- `favorites` - Favoritos

### 🔄 Migrações

Para atualizar o banco após mudanças nos models:
```bash
flask db init
flask db migrate -m "Descrição da mudança"
flask db upgrade
```

### 📈 Vantagens do MySQL

✅ **Performance**: Excelente para aplicações web
✅ **Escalabilidade**: Suporta grandes volumes de dados
✅ **Confiabilidade**: Muito estável e testado
✅ **Recursos**: Triggers, procedures, views
✅ **Backup**: Ferramentas robustas de backup
✅ **Monitoramento**: Ferramentas de análise de performance

### 🚀 Próximos Passos

1. **Configurar backup automático**
2. **Implementar índices para performance**
3. **Configurar replicação (produção)**
4. **Monitoramento com MySQL Workbench**
5. **Otimização de queries**

---

🎉 **Seu projeto está pronto para usar MySQL!**
