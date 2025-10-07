from datetime import datetime
import json

# SQLAlchemy será importado do app.py
from models import db

# ===== SISTEMA VIP =====

class UserCoins(db.Model):
    __tablename__ = 'user_coins'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('companies.id'), nullable=False, unique=True)
    purchased_coins = db.Column(db.Integer, default=0)
    vip_coins = db.Column(db.Integer, default=0)
    total_coins = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relacionamentos - usando string para evitar dependência circular
    # company = db.relationship('Company', backref='coins', lazy=True, foreign_keys=[user_id])
    
    def update_total(self):
        """Atualiza o total de moedas"""
        self.total_coins = self.purchased_coins + self.vip_coins
    
    def add_coins(self, amount, coin_type='purchased'):
        """Adiciona moedas ao usuário"""
        if coin_type == 'purchased':
            self.purchased_coins += amount
        elif coin_type == 'vip':
            self.vip_coins += amount
        self.update_total()
    
    def spend_coins(self, amount, coin_type='vip'):
        """Gasta moedas do usuário (prioriza VIP)"""
        if coin_type == 'vip' and self.vip_coins >= amount:
            self.vip_coins -= amount
        elif coin_type == 'purchased' and self.purchased_coins >= amount:
            self.purchased_coins -= amount
        elif self.vip_coins >= amount:
            self.vip_coins -= amount
        elif self.purchased_coins >= amount:
            self.purchased_coins -= amount
        else:
            return False
        self.update_total()
        return True
    
    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'purchased': self.purchased_coins,
            'vip': self.vip_coins,
            'total': self.total_coins,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }

class VIPSubscription(db.Model):
    __tablename__ = 'vip_subscriptions'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('companies.id'), nullable=False)
    stripe_subscription_id = db.Column(db.String(255), unique=True)
    status = db.Column(db.String(20), default='incomplete')  # active, canceled, past_due, incomplete
    current_period_start = db.Column(db.DateTime)
    current_period_end = db.Column(db.DateTime)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relacionamentos
    # company = db.relationship('Company', backref='vip_subscription', lazy=True, foreign_keys=[user_id])
    
    def is_active(self):
        """Verifica se a assinatura está ativa"""
        return self.status == 'active' and self.current_period_end and self.current_period_end > datetime.utcnow()
    
    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'stripe_subscription_id': self.stripe_subscription_id,
            'status': self.status,
            'current_period_start': self.current_period_start.isoformat() if self.current_period_start else None,
            'current_period_end': self.current_period_end.isoformat() if self.current_period_end else None,
            'is_active': self.is_active(),
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }

class HighlightedAd(db.Model):
    __tablename__ = 'highlighted_ads'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('companies.id'), nullable=False)
    ad_id = db.Column(db.Integer, nullable=False)
    ad_type = db.Column(db.String(20), nullable=False)  # vehicle, real_estate, land
    coin_type = db.Column(db.String(20), nullable=False)  # purchased, vip
    highlighted_at = db.Column(db.DateTime, default=datetime.utcnow)
    expires_at = db.Column(db.DateTime, nullable=False)
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relacionamentos
    # company = db.relationship('Company', backref='highlighted_ads', lazy=True, foreign_keys=[user_id])
    
    def is_expired(self):
        """Verifica se o destaque expirou"""
        return self.expires_at < datetime.utcnow()
    
    def to_dict(self):
        return {
            'id': self.id,
            'adId': self.ad_id,
            'adType': self.ad_type,
            'coinUsed': self.coin_type,
            'highlightedAt': self.highlighted_at.isoformat() if self.highlighted_at else None,
            'expiresAt': self.expires_at.isoformat() if self.expires_at else None,
            'isActive': self.is_active and not self.is_expired(),
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class Transaction(db.Model):
    __tablename__ = 'transactions'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('companies.id'), nullable=False)
    stripe_payment_intent_id = db.Column(db.String(255), unique=True)
    type = db.Column(db.String(20), nullable=False)  # coins_purchase, vip_subscription
    amount = db.Column(db.Numeric(10, 2), nullable=False)
    status = db.Column(db.String(20), default='pending')  # pending, completed, failed, canceled
    coins_added = db.Column(db.Integer, default=0)
    vip_activated = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relacionamentos
    # company = db.relationship('Company', backref='transactions', lazy=True, foreign_keys=[user_id])
    
    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'stripe_payment_intent_id': self.stripe_payment_intent_id,
            'type': self.type,
            'amount': float(self.amount) if self.amount else 0.0,
            'status': self.status,
            'coins_added': self.coins_added,
            'vip_activated': self.vip_activated,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }

class CoinPackage(db.Model):
    __tablename__ = 'coin_packages'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    coins = db.Column(db.Integer, nullable=False)
    price = db.Column(db.Numeric(10, 2), nullable=False)
    price_per_coin = db.Column(db.Numeric(10, 2), nullable=False)
    description = db.Column(db.Text)
    is_popular = db.Column(db.Boolean, default=False)
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'coins': self.coins,
            'price': float(self.price) if self.price else 0.0,
            'pricePerCoin': float(self.price_per_coin) if self.price_per_coin else 0.0,
            'description': self.description,
            'isPopular': self.is_popular,
            'isActive': self.is_active,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class VIPPlan(db.Model):
    __tablename__ = 'vip_plans'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    price = db.Column(db.Numeric(10, 2), nullable=False)
    coins_included = db.Column(db.Integer, nullable=False)
    benefits = db.Column(db.Text)  # JSON string
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def get_benefits(self):
        """Retorna os benefícios como lista"""
        if self.benefits:
            try:
                return json.loads(self.benefits)
            except:
                return []
        return []
    
    def set_benefits(self, benefits_list):
        """Define os benefícios como JSON"""
        self.benefits = json.dumps(benefits_list)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'price': float(self.price) if self.price else 0.0,
            'coinsIncluded': self.coins_included,
            'benefits': self.get_benefits(),
            'isActive': self.is_active,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
