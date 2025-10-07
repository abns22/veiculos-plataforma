# 🚗 Plataforma de Vitrine de Veículos

Uma plataforma completa para empresas exibirem seus veículos e usuários encontrarem o carro ideal.

## 🏗️ Arquitetura

- **Backend**: Flask (Python) com SQLAlchemy
- **Frontend**: React com TypeScript
- **Banco de Dados**: MySQL
- **Autenticação**: JWT
- **Upload de Imagens**: Local (desenvolvimento) / AWS S3 (produção)

## 🚀 Funcionalidades MVP

### Para Empresas
- ✅ Cadastro e login
- ✅ Dashboard de gestão
- ✅ Cadastro de veículos com múltiplas imagens
- ✅ Gestão de planos e assinaturas
- ✅ Relatórios básicos

### Para Usuários
- ✅ Busca avançada com filtros
- ✅ Visualização de veículos
- ✅ Sistema de favoritos
- ✅ Contato direto com empresas
- ✅ Comparador de veículos

## 📦 Instalação

### Backend
```bash
# Instalação automática (recomendado)
python install_mysql.py

# Ou instalação manual:
# Instalar dependências
pip install -r requirements.txt

# Configurar banco MySQL
python setup_mysql.py

# Executar servidor
python app.py
```

### Frontend
```bash
# Instalar dependências
npm install

# Executar em desenvolvimento
npm start
```

## 🔧 Configuração

1. Certifique-se de que o MySQL está rodando
2. Execute `python install_mysql.py` para instalação automática
3. Configure suas credenciais MySQL no arquivo `.env` se necessário
4. Execute `python init_db.py` para criar dados de exemplo
5. Inicie os serviços

## 📱 Acesso

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- Admin: http://localhost:5000/admin

## 🛠️ Tecnologias

- **Backend**: Flask, SQLAlchemy, JWT, Celery, Redis
- **Frontend**: React, TypeScript, Tailwind CSS, React Query
- **Banco**: MySQL
- **Deploy**: Docker, AWS/GCP
