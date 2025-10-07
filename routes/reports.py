from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, Report, ReportType, ReportStatus, User, Vehicle, RealEstate, Land
from decorators import admin_required

reports_bp = Blueprint('reports', __name__)

@reports_bp.route('/', methods=['POST'])
@jwt_required()
def create_report():
    """Criar nova denúncia"""
    try:
        identity = get_jwt_identity()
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
        
        if not user:
            return jsonify({'error': 'Usuário não encontrado'}), 404
        
        data = request.get_json()
        
        # Validações básicas
        if not data.get('content_type'):
            return jsonify({'error': 'Tipo de conteúdo é obrigatório'}), 400
        
        if not data.get('content_id'):
            return jsonify({'error': 'ID do conteúdo é obrigatório'}), 400
        
        if not data.get('report_type'):
            return jsonify({'error': 'Tipo de denúncia é obrigatório'}), 400
        
        # Verificar se o conteúdo existe
        content_type = data['content_type']
        content_id = data['content_id']
        
        if content_type == 'vehicle':
            content = Vehicle.query.get(content_id)
        elif content_type == 'real_estate':
            content = RealEstate.query.get(content_id)
        elif content_type == 'land':
            content = Land.query.get(content_id)
        else:
            return jsonify({'error': 'Tipo de conteúdo inválido'}), 400
        
        if not content:
            return jsonify({'error': 'Conteúdo não encontrado'}), 404
        
        # Verificar se o tipo de denúncia é válido
        report_type = data['report_type']
        valid_report_types = [rt.value for rt in ReportType]
        
        if report_type not in valid_report_types:
            return jsonify({'error': 'Tipo de denúncia inválido'}), 400
        
        # Criar denúncia
        report = Report(
            user_id=user_id,
            content_type=content_type,
            content_id=content_id,
            report_type=report_type,
            description=data.get('description', ''),
            status=ReportStatus.PENDING.value
        )
        
        db.session.add(report)
        db.session.commit()
        
        return jsonify({
            'message': 'Denúncia criada com sucesso',
            'report': report.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@reports_bp.route('/', methods=['GET'])
@jwt_required()
@admin_required
def get_reports():
    """Obter todas as denúncias (apenas admin)"""
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        status = request.args.get('status', 'all')
        content_type = request.args.get('content_type', 'all')
        
        # Query base
        query = Report.query
        
        # Filtro de status
        if status != 'all':
            query = query.filter_by(status=status)
        
        # Filtro de tipo de conteúdo
        if content_type != 'all':
            query = query.filter_by(content_type=content_type)
        
        # Ordenação por data de criação (mais recentes primeiro)
        query = query.order_by(Report.created_at.desc())
        
        # Paginação
        pagination = query.paginate(page=page, per_page=per_page, error_out=False)
        reports = pagination.items
        
        return jsonify({
            'reports': [report.to_dict() for report in reports],
            'total': pagination.total,
            'pages': pagination.pages,
            'current_page': page,
            'per_page': per_page,
            'has_next': pagination.has_next,
            'has_prev': pagination.has_prev
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@reports_bp.route('/<int:report_id>', methods=['GET'])
@jwt_required()
@admin_required
def get_report(report_id):
    """Obter detalhes de uma denúncia (apenas admin)"""
    try:
        report = Report.query.get(report_id)
        
        if not report:
            return jsonify({'error': 'Denúncia não encontrada'}), 404
        
        # Obter detalhes do conteúdo denunciado
        content = None
        if report.content_type == 'vehicle':
            content = Vehicle.query.get(report.content_id)
            if content:
                content = content.to_dict()
        elif report.content_type == 'real_estate':
            content = RealEstate.query.get(report.content_id)
            if content:
                content = content.to_dict()
        elif report.content_type == 'land':
            content = Land.query.get(report.content_id)
            if content:
                content = content.to_dict()
        
        report_data = report.to_dict()
        report_data['content'] = content
        
        return jsonify(report_data), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@reports_bp.route('/<int:report_id>', methods=['PUT'])
@jwt_required()
@admin_required
def update_report(report_id):
    """Atualizar status de uma denúncia (apenas admin)"""
    try:
        report = Report.query.get(report_id)
        
        if not report:
            return jsonify({'error': 'Denúncia não encontrada'}), 404
        
        data = request.get_json()
        
        # Atualizar status
        if 'status' in data:
            status = data['status']
            valid_statuses = [s.value for s in ReportStatus]
            
            if status not in valid_statuses:
                return jsonify({'error': 'Status inválido'}), 400
            
            report.status = status
        
        # Atualizar notas do admin
        if 'admin_notes' in data:
            report.admin_notes = data['admin_notes']
        
        db.session.commit()
        
        return jsonify({
            'message': 'Denúncia atualizada com sucesso',
            'report': report.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500