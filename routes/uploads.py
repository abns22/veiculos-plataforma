from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from werkzeug.utils import secure_filename
import os
import uuid
from datetime import datetime
from models import db, User, Company

uploads_bp = Blueprint('uploads', __name__)

ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp'}
MAX_FILE_SIZE = 5 * 1024 * 1024  # 5MB

def allowed_file(filename):
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@uploads_bp.route('/logo', methods=['POST'])
@jwt_required()
def upload_logo():
    """Upload de logo para empresa ou usuário"""
    try:
        identity = get_jwt_identity()
        
        # Verificar se há arquivo
        if 'logo' not in request.files:
            return jsonify({'error': 'Nenhum arquivo enviado'}), 400
        
        file = request.files['logo']
        
        if file.filename == '':
            return jsonify({'error': 'Nenhum arquivo selecionado'}), 400
        
        if not allowed_file(file.filename):
            return jsonify({'error': 'Tipo de arquivo não permitido. Use: PNG, JPG, JPEG, GIF ou WEBP'}), 400
        
        # Verificar tamanho do arquivo
        file.seek(0, 2)  # Ir para o final do arquivo
        file_size = file.tell()
        file.seek(0)  # Voltar para o início
        
        if file_size > MAX_FILE_SIZE:
            return jsonify({'error': 'Arquivo muito grande. Máximo 5MB'}), 400
        
        # Gerar nome único para o arquivo
        filename = secure_filename(file.filename)
        file_extension = filename.rsplit('.', 1)[1].lower()
        unique_filename = f"{uuid.uuid4().hex}.{file_extension}"
        
        # Criar diretório se não existir
        upload_folder = os.path.join(current_app.config['UPLOAD_FOLDER'], 'logos')
        os.makedirs(upload_folder, exist_ok=True)
        
        # Salvar arquivo
        file_path = os.path.join(upload_folder, unique_filename)
        file.save(file_path)
        
        # Gerar URL do arquivo
        logo_url = f"/uploads/logos/{unique_filename}"
        
        # Atualizar no banco de dados
        if isinstance(identity, str) and identity.startswith('company_'):
            # Empresa
            company_id = int(identity.split('_')[1])
            company = Company.query.get(company_id)
            if company:
                company.logo_url = logo_url
                db.session.commit()
        else:
            # Usuário
            # Processar identity baseado no novo formato
            if isinstance(identity, str):
                if identity.startswith('user_'):
                    user_id = int(identity.split('_')[1])
                else:
                    # Fallback para formato antigo
                    user_id = int(identity)
            else:
                user_id = int(identity)
            user = User.query.get(user_id)
            if user:
                user.logo_url = logo_url
                db.session.commit()
        
        return jsonify({
            'message': 'Logo enviada com sucesso',
            'logo_url': logo_url
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Erro interno do servidor'}), 500
