from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, User, Company
from models_reviews import Review, ReviewReport
from datetime import datetime
from decorators import specific_admin_required

reviews_bp = Blueprint('reviews', __name__)

@reviews_bp.route('/', methods=['POST'])
@jwt_required()
def create_review():
    """Criar nova avaliação"""
    try:
        identity = get_jwt_identity()
        # Processar identity baseado no novo formato
        if identity:
            if isinstance(identity, str):
                if identity.startswith('user_'):
                    reviewer_id = int(identity.split('_')[1])
                else:
                    # Fallback para formato antigo
                    reviewer_id = int(identity)
            else:
                reviewer_id = int(identity)
        else:
            reviewer_id = None
        reviewer = User.query.get(reviewer_id)
        
        if not reviewer:
            return jsonify({'error': 'Usuário não encontrado'}), 404
        
        data = request.get_json()
        
        # Validações
        if not data.get('rating') or not (1 <= data['rating'] <= 5):
            return jsonify({'error': 'Avaliação deve ser entre 1 e 5 estrelas'}), 400
        
        if not data.get('comment'):
            return jsonify({'error': 'Comentário é obrigatório'}), 400
        
        # Verificar se está avaliando empresa ou usuário
        reviewed_company_id = data.get('reviewed_company_id')
        reviewed_user_id = data.get('reviewed_user_id')
        
        if not reviewed_company_id and not reviewed_user_id:
            return jsonify({'error': 'Deve especificar empresa ou usuário para avaliar'}), 400
        
        if reviewed_company_id and reviewed_user_id:
            return jsonify({'error': 'Não é possível avaliar empresa e usuário ao mesmo tempo'}), 400
        
        # Verificar se a empresa/usuário existe
        if reviewed_company_id:
            company = Company.query.get(reviewed_company_id)
            if not company:
                return jsonify({'error': 'Empresa não encontrada'}), 404
        
        if reviewed_user_id:
            user = User.query.get(reviewed_user_id)
            if not user:
                return jsonify({'error': 'Usuário não encontrado'}), 404
        
        # Verificar se já existe avaliação do mesmo usuário
        existing_review = Review.query.filter_by(
            reviewer_id=reviewer_id,
            reviewed_company_id=reviewed_company_id,
            reviewed_user_id=reviewed_user_id
        ).first()
        
        if existing_review:
            return jsonify({'error': 'Você já avaliou este usuário/empresa'}), 400
        
        # Criar avaliação
        review = Review(
            reviewer_id=reviewer_id,
            reviewed_company_id=reviewed_company_id,
            reviewed_user_id=reviewed_user_id,
            rating=data['rating'],
            title=data.get('title', ''),
            comment=data['comment'],
            is_verified=data.get('is_verified', False),
            moderation_status='pending'
        )
        
        db.session.add(review)
        db.session.commit()
        
        return jsonify({
            'message': 'Avaliação criada com sucesso',
            'review': review.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Erro interno do servidor'}), 500

@reviews_bp.route('/company/<int:company_id>', methods=['GET'])
def get_company_reviews(company_id):
    """Obter avaliações de uma empresa"""
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 10, type=int)
        status = request.args.get('status', 'approved')  # pending, approved, all
        
        # Query base
        query = Review.query.filter_by(reviewed_company_id=company_id, is_public=True)
        
        # Filtro por status de moderação
        if status == 'approved':
            query = query.filter_by(moderation_status='approved')
        elif status == 'pending':
            query = query.filter_by(moderation_status='pending')
        
        # Paginação
        reviews = query.order_by(Review.created_at.desc()).paginate(
            page=page, per_page=per_page, error_out=False
        )
        
        # Calcular média de avaliações
        avg_rating = db.session.query(db.func.avg(Review.rating)).filter_by(
            reviewed_company_id=company_id, 
            moderation_status='approved'
        ).scalar() or 0
        
        return jsonify({
            'reviews': [review.to_dict() for review in reviews.items],
            'average_rating': round(float(avg_rating), 1),
            'total_reviews': reviews.total,
            'pagination': {
                'page': page,
                'per_page': per_page,
                'total': reviews.total,
                'pages': reviews.pages,
                'has_next': reviews.has_next,
                'has_prev': reviews.has_prev
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Erro interno do servidor'}), 500

@reviews_bp.route('/user/<int:user_id>', methods=['GET'])
def get_user_reviews(user_id):
    """Obter avaliações de um usuário"""
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 10, type=int)
        status = request.args.get('status', 'approved')  # pending, approved, all
        
        # Query base
        query = Review.query.filter_by(reviewed_user_id=user_id, is_public=True)
        
        # Filtro por status de moderação
        if status == 'approved':
            query = query.filter_by(moderation_status='approved')
        elif status == 'pending':
            query = query.filter_by(moderation_status='pending')
        
        # Paginação
        reviews = query.order_by(Review.created_at.desc()).paginate(
            page=page, per_page=per_page, error_out=False
        )
        
        # Calcular média de avaliações
        avg_rating = db.session.query(db.func.avg(Review.rating)).filter_by(
            reviewed_user_id=user_id, 
            moderation_status='approved'
        ).scalar() or 0
        
        return jsonify({
            'reviews': [review.to_dict() for review in reviews.items],
            'average_rating': round(float(avg_rating), 1),
            'total_reviews': reviews.total,
            'pagination': {
                'page': page,
                'per_page': per_page,
                'total': reviews.total,
                'pages': reviews.pages,
                'has_next': reviews.has_next,
                'has_prev': reviews.has_prev
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Erro interno do servidor'}), 500

@reviews_bp.route('/<int:review_id>/report', methods=['POST'])
@jwt_required()
def report_review(review_id):
    """Denunciar uma avaliação"""
    try:
        identity = get_jwt_identity()
        # Processar identity baseado no novo formato
        if identity:
            if isinstance(identity, str):
                if identity.startswith('user_'):
                    reporter_id = int(identity.split('_')[1])
                else:
                    # Fallback para formato antigo
                    reporter_id = int(identity)
            else:
                reporter_id = int(identity)
        else:
            reporter_id = None
        reporter = User.query.get(reporter_id)
        
        if not reporter:
            return jsonify({'error': 'Usuário não encontrado'}), 404
        
        review = Review.query.get_or_404(review_id)
        
        # Verificar se já denunciou esta avaliação
        existing_report = ReviewReport.query.filter_by(
            review_id=review_id,
            reporter_id=reporter_id
        ).first()
        
        if existing_report:
            return jsonify({'error': 'Você já denunciou esta avaliação'}), 400
        
        data = request.get_json()
        
        # Validações
        if not data.get('reason'):
            return jsonify({'error': 'Motivo da denúncia é obrigatório'}), 400
        
        valid_reasons = ['spam', 'inappropriate', 'fake', 'other']
        if data['reason'] not in valid_reasons:
            return jsonify({'error': 'Motivo inválido'}), 400
        
        # Criar denúncia
        report = ReviewReport(
            review_id=review_id,
            reporter_id=reporter_id,
            reason=data['reason'],
            description=data.get('description', '')
        )
        
        # Incrementar contador de denúncias na avaliação
        review.report_count += 1
        review.last_reported_at = datetime.utcnow()
        
        # Se tem muitas denúncias, marcar para moderação
        if review.report_count >= 3:
            review.moderation_status = 'reported'
        
        db.session.add(report)
        db.session.commit()
        
        return jsonify({
            'message': 'Denúncia enviada com sucesso',
            'report': report.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Erro interno do servidor'}), 500

@reviews_bp.route('/<int:review_id>/request-removal', methods=['POST'])
@jwt_required()
def request_review_removal(review_id):
    """Solicitar remoção de avaliação (empresa/usuário avaliado)"""
    try:
        identity = get_jwt_identity()
        # Processar identity baseado no novo formato
        if identity:
            if isinstance(identity, str):
                if identity.startswith('user_'):
                    user_id = int(identity.split('_')[1])
                else:
                    # Fallback para formato antigo
                    user_id = int(identity)
            else:
                user_id = int(identity)
        else:
            user_id = None
        user = User.query.get(user_id)
        
        if not user:
            return jsonify({'error': 'Usuário não encontrado'}), 404
        
        review = Review.query.get_or_404(review_id)
        
        # Verificar se o usuário pode solicitar remoção
        can_request = False
        
        # Se é empresa avaliada
        if review.reviewed_company_id:
            company = Company.query.get(review.reviewed_company_id)
            if company and company.id == user.company_id:
                can_request = True
        
        # Se é usuário avaliado
        if review.reviewed_user_id == user_id:
            can_request = True
        
        if not can_request:
            return jsonify({'error': 'Você não pode solicitar remoção desta avaliação'}), 403
        
        data = request.get_json()
        
        # Criar uma denúncia especial para solicitação de remoção
        report = ReviewReport(
            review_id=review_id,
            reporter_id=user_id,
            reason='removal_request',
            description=data.get('reason', 'Solicitação de remoção de avaliação'),
            status='pending'
        )
        
        # Marcar avaliação como reportada
        review.moderation_status = 'reported'
        review.report_count += 1
        review.last_reported_at = datetime.utcnow()
        
        db.session.add(report)
        db.session.commit()
        
        return jsonify({
            'message': 'Solicitação de remoção enviada para moderação',
            'report': report.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Erro interno do servidor'}), 500

@reviews_bp.route('/moderation', methods=['GET'])
@specific_admin_required
def get_moderation_queue():
    """Obter fila de moderação (apenas admin alfredo_gi@hotmail.com)"""
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        status = request.args.get('status', 'all')  # pending, reported, all
        
        # Query base
        query = Review.query.filter(Review.moderation_status.in_(['pending', 'reported']))
        
        # Filtro por status
        if status == 'pending':
            query = query.filter_by(moderation_status='pending')
        elif status == 'reported':
            query = query.filter_by(moderation_status='reported')
        
        # Ordenar por denúncias primeiro, depois por data
        reviews = query.order_by(
            Review.report_count.desc(),
            Review.last_reported_at.desc().nullslast(),
            Review.created_at.desc()
        ).paginate(page=page, per_page=per_page, error_out=False)
        
        # Buscar denúncias relacionadas
        reviews_with_reports = []
        for review in reviews.items:
            review_dict = review.to_dict()
            reports = ReviewReport.query.filter_by(review_id=review.id).all()
            review_dict['reports'] = [report.to_dict() for report in reports]
            reviews_with_reports.append(review_dict)
        
        return jsonify({
            'reviews': reviews_with_reports,
            'pagination': {
                'page': page,
                'per_page': per_page,
                'total': reviews.total,
                'pages': reviews.pages,
                'has_next': reviews.has_next,
                'has_prev': reviews.has_prev
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Erro interno do servidor'}), 500

@reviews_bp.route('/<int:review_id>/moderate', methods=['POST'])
@specific_admin_required
def moderate_review(review_id):
    """Moderar avaliação (apenas admin alfredo_gi@hotmail.com)"""
    try:
        identity = get_jwt_identity()
        moderator_id = int(identity) if identity else None
        
        review = Review.query.get_or_404(review_id)
        data = request.get_json()
        
        action = data.get('action')  # approve, reject, delete
        
        if action not in ['approve', 'reject', 'delete']:
            return jsonify({'error': 'Ação inválida'}), 400
        
        if action == 'approve':
            review.moderation_status = 'approved'
            review.is_public = True
            review.is_moderated = True
        elif action == 'reject':
            review.moderation_status = 'rejected'
            review.is_public = False
        elif action == 'delete':
            review.moderation_status = 'deleted'
            review.is_public = False
        
        review.moderated_by = moderator_id
        review.moderated_at = datetime.utcnow()
        review.moderation_reason = data.get('reason', '')
        
        # Se aprovou, marcar todas as denúncias como rejeitadas
        if action == 'approve':
            reports = ReviewReport.query.filter_by(review_id=review_id, status='pending').all()
            for report in reports:
                report.status = 'rejected'
                report.reviewed_by = moderator_id
                report.reviewed_at = datetime.utcnow()
                report.admin_notes = 'Avaliação aprovada pelo administrador'
        
        # Se rejeitou/apagou, aprovar as denúncias
        elif action in ['reject', 'delete']:
            reports = ReviewReport.query.filter_by(review_id=review_id, status='pending').all()
            for report in reports:
                report.status = 'approved'
                report.reviewed_by = moderator_id
                report.reviewed_at = datetime.utcnow()
                report.admin_notes = f'Avaliação {action}ada pelo administrador'
        
        db.session.commit()
        
        return jsonify({
            'message': f'Avaliação {action}ada com sucesso',
            'review': review.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Erro interno do servidor'}), 500
