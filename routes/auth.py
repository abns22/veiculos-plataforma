from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from models import db, User, Company
from datetime import datetime
import re

auth_bp = Blueprint('auth', __name__)

def validate_email(email):
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return re.match(pattern, email) is not None

@auth_bp.route('/register/user', methods=['POST'])
def register_user():
    try:
        data = request.get_json()
        
        # Validações
        if not data.get('email') or not data.get('password') or not data.get('name'):
            return jsonify({'error': 'Email, senha e nome são obrigatórios'}), 400
        
        if not validate_email(data['email']):
            return jsonify({'error': 'Email inválido'}), 400
        
        if len(data['password']) < 6:
            return jsonify({'error': 'Senha deve ter pelo menos 6 caracteres'}), 400
        
        # Verificar se email já existe
        if User.query.filter_by(email=data['email']).first():
            return jsonify({'error': 'Email já cadastrado'}), 409
        
        # Criar usuário
        user = User(
            email=data['email'],
            name=data['name'],
            phone=data.get('phone')
        )
        user.set_password(data['password'])
        
        db.session.add(user)
        db.session.commit()
        
        # Gerar token
        token = user.generate_token()
        
        return jsonify({
            'message': 'Usuário cadastrado com sucesso',
            'token': token,
            'user': user.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Erro interno do servidor'}), 500

@auth_bp.route('/register/company', methods=['POST'])
def register_company():
    try:
        data = request.get_json()
        
        # Validações
        required_fields = ['email', 'password', 'name', 'phone', 'cnpj']
        for field in required_fields:
            if not data.get(field):
                return jsonify({'error': f'{field} é obrigatório'}), 400
        
        if not validate_email(data['email']):
            return jsonify({'error': 'Email inválido'}), 400
        
        if len(data['password']) < 6:
            return jsonify({'error': 'Senha deve ter pelo menos 6 caracteres'}), 400
        
        # Verificar se email ou CNPJ já existem
        if Company.query.filter_by(email=data['email']).first():
            return jsonify({'error': 'Email já cadastrado'}), 409
        
        if Company.query.filter_by(cnpj=data['cnpj']).first():
            return jsonify({'error': 'CNPJ já cadastrado'}), 409
        
        # Criar empresa
        company = Company(
            email=data['email'],
            name=data['name'],
            phone=data['phone'],
            cnpj=data['cnpj'],
            address=data.get('address'),
            city=data.get('city'),
            state=data.get('state'),
            zip_code=data.get('zip_code'),
            description=data.get('description'),
            website=data.get('website'),
            whatsapp=data.get('whatsapp')
        )
        company.set_password(data['password'])
        
        db.session.add(company)
        db.session.commit()
        
        # Gerar token
        token = company.generate_token()
        
        return jsonify({
            'message': 'Empresa cadastrada com sucesso',
            'token': token,
            'company': company.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Erro interno do servidor'}), 500

@auth_bp.route('/login/user', methods=['POST'])
def login_user():
    try:
        data = request.get_json()
        
        if not data.get('email') or not data.get('password'):
            return jsonify({'error': 'Email e senha são obrigatórios'}), 400
        
        user = User.query.filter_by(email=data['email']).first()
        
        if not user or not user.check_password(data['password']):
            return jsonify({'error': 'Credenciais inválidas'}), 401
        
        if not user.is_active:
            return jsonify({'error': 'Conta desativada'}), 403
        
        token = user.generate_token()
        
        return jsonify({
            'message': 'Login realizado com sucesso',
            'token': token,
            'user': user.to_dict()
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Erro interno do servidor'}), 500

@auth_bp.route('/login/company', methods=['POST'])
def login_company():
    try:
        data = request.get_json()
        
        if not data.get('email') or not data.get('password'):
            return jsonify({'error': 'Email e senha são obrigatórios'}), 400
        
        company = Company.query.filter_by(email=data['email']).first()
        
        if not company or not company.check_password(data['password']):
            return jsonify({'error': 'Credenciais inválidas'}), 401
        
        if not company.is_active:
            return jsonify({'error': 'Conta desativada'}), 403
        
        token = company.generate_token()
        
        return jsonify({
            'message': 'Login realizado com sucesso',
            'token': token,
            'company': company.to_dict()
        }), 200
        
    except Exception as e:
        print(f"Erro no login da empresa: {str(e)}")
        return jsonify({'error': f'Erro interno do servidor: {str(e)}'}), 500

@auth_bp.route('/me', methods=['GET'])
@jwt_required()
def get_current_user():
    try:
        identity = get_jwt_identity()
        
        if isinstance(identity, str) and identity.startswith('company_'):
            company_id = int(identity.split('_')[1])
            company = Company.query.get(company_id)
            if not company:
                return jsonify({'error': 'Empresa não encontrada'}), 404
            return jsonify({'type': 'company', 'data': company.to_dict()}), 200
        elif isinstance(identity, str) and identity.startswith('user_'):
            user_id = int(identity.split('_')[1])
            user = User.query.get(user_id)
            if not user:
                return jsonify({'error': 'Usuário não encontrado'}), 404
            return jsonify({'type': 'user', 'data': user.to_dict()}), 200
        else:
            # Fallback para tokens antigos (apenas ID)
            try:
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
                    return jsonify({'type': 'user', 'data': user.to_dict()}), 200
                company = Company.query.get(user_id)
                if company:
                    return jsonify({'type': 'company', 'data': company.to_dict()}), 200
                return jsonify({'error': 'Usuário ou empresa não encontrado'}), 404
            except (ValueError, TypeError):
                return jsonify({'error': 'Token inválido'}), 401
            
    except Exception as e:
        return jsonify({'error': 'Erro interno do servidor'}), 500

@auth_bp.route('/logout', methods=['POST'])
@jwt_required()
def logout():
    # Com JWT, o logout é feito no frontend removendo o token
    return jsonify({'message': 'Logout realizado com sucesso'}), 200
