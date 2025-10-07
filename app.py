from flask import Flask, request, jsonify, send_from_directory
from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
from flask_jwt_extended import JWTManager
from flask_cors import CORS
# from flask_limiter import Limiter
# from flask_limiter.util import get_remote_address
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime, timedelta
import os
from dotenv import load_dotenv

# Carregar variáveis de ambiente do arquivo .env
load_dotenv()

# Configurações
import os

app = Flask(__name__)

# Verificar se está em produção
is_production = os.environ.get('FLASK_ENV') == 'production'

if is_production:
    # Configurações de produção
    app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'change-this-in-production')
    app.config['SQLALCHEMY_DATABASE_URI'] = os.environ.get('DATABASE_URL', 'mysql+pymysql://username:password@host:port/database')
    app.config['JWT_SECRET_KEY'] = os.environ.get('JWT_SECRET_KEY', 'change-this-in-production')
else:
    # Configurações de desenvolvimento
    app.config['SECRET_KEY'] = 'dev-secret-key-change-in-production'
    app.config['SQLALCHEMY_DATABASE_URI'] = 'mysql+pymysql://root:12031994%40lF@127.0.0.1:3306/veiculos'
    app.config['JWT_SECRET_KEY'] = 'jwt-secret-change-in-production'

# Configurações comuns
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(hours=24)
app.config['JWT_ALGORITHM'] = 'HS256'
app.config['JWT_TOKEN_LOCATION'] = ['headers']
app.config['JWT_HEADER_NAME'] = 'Authorization'
app.config['JWT_HEADER_TYPE'] = 'Bearer'
app.config['UPLOAD_FOLDER'] = 'uploads'
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max file size

# Desabilitar redirecionamentos automáticos para evitar problemas de CORS
app.url_map.strict_slashes = False

# Inicializar extensões
from models import db, User
db.init_app(app)
migrate = Migrate(app, db)
jwt = JWTManager(app)

# Configurar JWT sem user_lookup_callback para evitar conflitos

# Callback para lidar com identidades customizadas
@jwt.additional_claims_loader
def add_claims_to_access_token(identity):
    return {}

# Callback para verificar se o token é válido
@jwt.token_in_blocklist_loader
def check_if_token_revoked(jwt_header, jwt_payload):
    return False

# Configuração CORS
if is_production:
    # Produção - permitir apenas domínios específicos
    CORS_ORIGINS = [
        'https://your-username.pythonanywhere.com',
        'https://www.your-username.pythonanywhere.com'
    ]
else:
    # Desenvolvimento
    CORS_ORIGINS = ['http://localhost:3000', 'http://127.0.0.1:3000']

CORS(app, 
     origins=CORS_ORIGINS,
     methods=['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
     allow_headers=['Content-Type', 'Authorization', 'X-Requested-With'],
     supports_credentials=True)

# Importar models após inicializar db
from models import User, Company, Vehicle, Plan, Contact, Favorite

# Rate limiting (comentado para evitar problemas de instalação)
# limiter = Limiter(
#     key_func=get_remote_address,
#     default_limits=["200 per day", "50 per hour"]
# )
# limiter.init_app(app)

# Criar diretório de uploads
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

# Importar rotas
from routes.auth import auth_bp
from routes.companies import companies_bp
from routes.vehicles import vehicles_bp
from routes.search import search_bp
from routes.contacts import contacts_bp
from routes.favorites import favorites_bp
from routes.properties import properties_bp
from routes.lands import lands_bp
from routes.real_estates import real_estates_bp
from routes.reviews import reviews_bp
from routes.sponsors import sponsors_bp
from routes.reports import reports_bp
from routes.uploads import uploads_bp
from routes.vip import vip_bp

# Registrar blueprints
app.register_blueprint(auth_bp, url_prefix='/api/auth')
app.register_blueprint(companies_bp, url_prefix='/api/companies')
app.register_blueprint(vehicles_bp, url_prefix='/api/vehicles')
app.register_blueprint(search_bp, url_prefix='/api/search')
app.register_blueprint(contacts_bp, url_prefix='/api/contacts')
app.register_blueprint(favorites_bp, url_prefix='/api/favorites')
app.register_blueprint(properties_bp, url_prefix='/api/properties')
app.register_blueprint(lands_bp, url_prefix='/api/lands')
app.register_blueprint(real_estates_bp, url_prefix='/api/real-estates')
app.register_blueprint(reviews_bp, url_prefix='/api/reviews')
app.register_blueprint(sponsors_bp, url_prefix='/api/sponsors')
app.register_blueprint(reports_bp, url_prefix='/api/reports')
app.register_blueprint(uploads_bp, url_prefix='/api/upload')
app.register_blueprint(vip_bp, url_prefix='/api/vip')

@app.route('/', methods=['GET', 'POST'])
def index():
    return jsonify({
        'message': 'API da Plataforma de Veículos',
        'version': '1.0.0',
        'endpoints': {
            'auth': '/api/auth',
            'companies': '/api/companies',
            'vehicles': '/api/vehicles',
            'search': '/api/search',
            'contacts': '/api/contacts',
            'favorites': '/api/favorites',
            'properties': '/api/properties',
            'lands': '/api/lands',
            'sponsors': '/api/sponsors',
            'reports': '/api/reports',
            'vip': '/api/vip'
        }
    })

@app.route('/api/health')
def health_check():
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.utcnow().isoformat()
    })

# Rota para servir imagens estáticas
@app.route('/uploads/<path:filename>')
def uploaded_file(filename):
    return send_from_directory(app.config['UPLOAD_FOLDER'], filename)

# Error handlers
@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Endpoint não encontrado'}), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({'error': 'Erro interno do servidor'}), 500

@app.errorhandler(413)
def too_large(error):
    return jsonify({'error': 'Arquivo muito grande'}), 413

if __name__ == '__main__':
    # Desabilitar logs de requisições HTTP
    import logging
    log = logging.getLogger('werkzeug')
    log.setLevel(logging.ERROR)
    
    app.run(debug=True, host='0.0.0.0', port=5000)
