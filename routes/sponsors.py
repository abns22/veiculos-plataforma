from flask import Blueprint, request, jsonify, g
from models import db, Sponsor, User
from decorators import admin_required, specific_admin_required
import os
from werkzeug.utils import secure_filename
from datetime import datetime

sponsors_bp = Blueprint('sponsors_bp', __name__)

# Função auxiliar para verificar extensões de arquivo permitidas
def allowed_file(filename):
    ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'svg'}
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

# Função auxiliar para salvar imagens de patrocinadores
def save_sponsor_logo(file):
    if not file or not allowed_file(file.filename):
        return None
        
    # Criar diretório se não existir
    upload_folder = os.path.join('uploads', 'sponsors')
    if not os.path.exists(upload_folder):
        os.makedirs(upload_folder)
    
    # Gerar nome de arquivo seguro com timestamp
    filename = secure_filename(file.filename)
    timestamp = datetime.now().strftime('%Y%m%d%H%M%S')
    new_filename = f"{timestamp}_{filename}"
    
    # Salvar arquivo
    file_path = os.path.join(upload_folder, new_filename)
    file.save(file_path)
    
    # Retornar caminho relativo para armazenar no banco
    return os.path.join('uploads', 'sponsors', new_filename)

@sponsors_bp.route('/', methods=['GET'])
def get_sponsors():
    """Obter lista de patrocinadores ativos"""
    try:
        sponsors = Sponsor.query.filter_by(is_active=True).all()
        return jsonify({
            'sponsors': [sponsor.to_dict() for sponsor in sponsors]
        }), 200
    except Exception as e:
        return jsonify({'error': 'Erro interno do servidor'}), 500

@sponsors_bp.route('/<int:sponsor_id>', methods=['GET'])
def get_sponsor(sponsor_id):
    """Obter detalhes de um patrocinador específico"""
    try:
        sponsor = Sponsor.query.get(sponsor_id)
        if not sponsor or not sponsor.is_active:
            return jsonify({'error': 'Patrocinador não encontrado'}), 404
            
        return jsonify({
            'sponsor': sponsor.to_dict()
        }), 200
    except Exception as e:
        return jsonify({'error': 'Erro interno do servidor'}), 500

@sponsors_bp.route('/', methods=['POST'])
@specific_admin_required
def create_sponsor():
    """Criar novo patrocinador (apenas admin)"""
    try:
        # Validar dados
        if not request.form.get('name'):
            return jsonify({'error': 'Nome é obrigatório'}), 400
            
        if not request.form.get('email'):
            return jsonify({'error': 'Email é obrigatório'}), 400
        
        # Verificar se já existe patrocinador com este email
        existing = Sponsor.query.filter_by(email=request.form.get('email')).first()
        if existing:
            return jsonify({'error': 'Email já cadastrado'}), 400
        
        # Criar novo patrocinador
        sponsor = Sponsor(
            name=request.form.get('name'),
            email=request.form.get('email'),
            phone=request.form.get('phone'),
            website=request.form.get('website'),
            description=request.form.get('description'),
            category=request.form.get('category', 'sponsor')
        )
        
        # Processar logo se enviado
        if 'logo' in request.files:
            logo_path = save_sponsor_logo(request.files['logo'])
            if logo_path:
                sponsor.logo_url = logo_path
        
        db.session.add(sponsor)
        db.session.commit()
        
        return jsonify({
            'message': 'Patrocinador criado com sucesso',
            'sponsor': sponsor.to_dict()
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Erro interno do servidor'}), 500

@sponsors_bp.route('/<int:sponsor_id>', methods=['PUT'])
@specific_admin_required
def update_sponsor(sponsor_id):
    """Atualizar patrocinador existente (apenas admin)"""
    try:
        sponsor = Sponsor.query.get(sponsor_id)
        if not sponsor:
            return jsonify({'error': 'Patrocinador não encontrado'}), 404
        
        # Atualizar campos
        if request.form.get('name'):
            sponsor.name = request.form.get('name')
            
        if request.form.get('email'):
            # Verificar se email já está em uso por outro patrocinador
            existing = Sponsor.query.filter(Sponsor.email == request.form.get('email'), 
                                          Sponsor.id != sponsor_id).first()
            if existing:
                return jsonify({'error': 'Email já cadastrado'}), 400
                
            sponsor.email = request.form.get('email')
        
        if 'phone' in request.form:
            sponsor.phone = request.form.get('phone')
            
        if 'website' in request.form:
            sponsor.website = request.form.get('website')
            
        if 'description' in request.form:
            sponsor.description = request.form.get('description')
            
        if 'category' in request.form:
            sponsor.category = request.form.get('category')
            
        if 'is_active' in request.form:
            sponsor.is_active = request.form.get('is_active') == 'true'
        
        # Processar logo se enviado
        if 'logo' in request.files:
            logo_path = save_sponsor_logo(request.files['logo'])
            if logo_path:
                # Remover logo antigo se existir
                if sponsor.logo_url and os.path.exists(sponsor.logo_url):
                    try:
                        os.remove(sponsor.logo_url)
                    except:
                        pass  # Ignorar erros ao remover arquivo
                        
                sponsor.logo_url = logo_path
        
        db.session.commit()
        
        return jsonify({
            'message': 'Patrocinador atualizado com sucesso',
            'sponsor': sponsor.to_dict()
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Erro interno do servidor'}), 500

@sponsors_bp.route('/<int:sponsor_id>', methods=['DELETE'])
@specific_admin_required
def delete_sponsor(sponsor_id):
    """Excluir patrocinador (apenas admin)"""
    try:
        sponsor = Sponsor.query.get(sponsor_id)
        if not sponsor:
            return jsonify({'error': 'Patrocinador não encontrado'}), 404
        
        # Remover logo se existir
        if sponsor.logo_url and os.path.exists(sponsor.logo_url):
            try:
                os.remove(sponsor.logo_url)
            except:
                pass  # Ignorar erros ao remover arquivo
        
        db.session.delete(sponsor)
        db.session.commit()
        
        return jsonify({
            'message': 'Patrocinador excluído com sucesso'
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Erro interno do servidor'}), 500