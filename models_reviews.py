from datetime import datetime
from models import db

class Review(db.Model):
    """Avaliações de empresas e usuários"""
    __tablename__ = 'reviews'
    
    id = db.Column(db.Integer, primary_key=True)
    reviewer_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    reviewed_company_id = db.Column(db.Integer, db.ForeignKey('companies.id'), nullable=True)
    reviewed_user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True)
    
    # Conteúdo da avaliação
    rating = db.Column(db.Integer, nullable=False)  # 1-5 estrelas
    title = db.Column(db.String(200))
    comment = db.Column(db.Text)
    
    # Metadados
    is_verified = db.Column(db.Boolean, default=False)  # Compra confirmada
    is_public = db.Column(db.Boolean, default=True)
    is_moderated = db.Column(db.Boolean, default=False)  # Aprovado pelo admin
    
    # Moderação
    moderation_status = db.Column(db.String(20), default='pending')  # pending, approved, rejected, reported
    moderation_reason = db.Column(db.Text)
    moderated_by = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True)
    moderated_at = db.Column(db.DateTime)
    
    # Denúncias
    report_count = db.Column(db.Integer, default=0)
    last_reported_at = db.Column(db.DateTime)
    
    created_at = db.Column(db.DateTime, default=datetime.utcnow, index=True)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        from models import User, Company
        
        return {
            'id': self.id,
            'reviewer_id': self.reviewer_id,
            'reviewer': User.query.get(self.reviewer_id).to_dict() if self.reviewer_id else None,
            'reviewed_company_id': self.reviewed_company_id,
            'reviewed_company': Company.query.get(self.reviewed_company_id).to_dict() if self.reviewed_company_id else None,
            'reviewed_user_id': self.reviewed_user_id,
            'reviewed_user': User.query.get(self.reviewed_user_id).to_dict() if self.reviewed_user_id else None,
            'rating': self.rating,
            'title': self.title,
            'comment': self.comment,
            'is_verified': self.is_verified,
            'is_public': self.is_public,
            'is_moderated': self.is_moderated,
            'moderation_status': self.moderation_status,
            'moderation_reason': self.moderation_reason,
            'moderated_by': self.moderated_by,
            'moderated_at': self.moderated_at.isoformat() if self.moderated_at else None,
            'report_count': self.report_count,
            'last_reported_at': self.last_reported_at.isoformat() if self.last_reported_at else None,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }

class ReviewReport(db.Model):
    """Denúncias de avaliações"""
    __tablename__ = 'review_reports'
    
    id = db.Column(db.Integer, primary_key=True)
    review_id = db.Column(db.Integer, db.ForeignKey('reviews.id'), nullable=False)
    reporter_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    
    # Motivo da denúncia
    reason = db.Column(db.String(100), nullable=False)  # spam, inappropriate, fake, other
    description = db.Column(db.Text)
    
    # Status da denúncia
    status = db.Column(db.String(20), default='pending')  # pending, approved, rejected
    reviewed_by = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True)
    reviewed_at = db.Column(db.DateTime)
    admin_notes = db.Column(db.Text)
    
    created_at = db.Column(db.DateTime, default=datetime.utcnow, index=True)
    
    def to_dict(self):
        from models import User
        
        return {
            'id': self.id,
            'review_id': self.review_id,
            'review': Review.query.get(self.review_id).to_dict() if self.review_id else None,
            'reporter_id': self.reporter_id,
            'reporter': User.query.get(self.reporter_id).to_dict() if self.reporter_id else None,
            'reason': self.reason,
            'description': self.description,
            'status': self.status,
            'reviewed_by': self.reviewed_by,
            'reviewed_at': self.reviewed_at.isoformat() if self.reviewed_at else None,
            'admin_notes': self.admin_notes,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
