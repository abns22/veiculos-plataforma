from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import create_access_token
from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash
import json
from enum import Enum

# SQLAlchemy será inicializado no app.py
db = SQLAlchemy()

class Sponsor(db.Model):
    __tablename__ = 'sponsors'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(200), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    phone = db.Column(db.String(20))
    logo_url = db.Column(db.String(500))
    website = db.Column(db.String(200))
    description = db.Column(db.Text)
    category = db.Column(db.String(50), default='sponsor')  # 'official' ou 'sponsor'
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'email': self.email,
            'phone': self.phone,
            'logo_url': self.logo_url,
            'website': self.website,
            'description': self.description,
            'category': self.category,
            'is_active': self.is_active,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }


class ContentType(Enum):
    VEHICLE = 'vehicle'
    REAL_ESTATE = 'real_estate'
    LAND = 'land'


class ReportType(Enum):
    FRAUD = 'fraud'
    INAPPROPRIATE_CONTENT = 'inappropriate_content'
    MISLEADING_INFO = 'misleading_info'
    DUPLICATE = 'duplicate'
    OTHER = 'other'


class ReportStatus(Enum):
    PENDING = 'pending'
    UNDER_REVIEW = 'under_review'
    RESOLVED = 'resolved'
    DISMISSED = 'dismissed'


class Report(db.Model):
    __tablename__ = 'reports'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    content_type = db.Column(db.String(20), nullable=False, default=ContentType.VEHICLE.value)
    content_id = db.Column(db.Integer, nullable=False)
    report_type = db.Column(db.String(50), nullable=False, default=ReportType.OTHER.value)
    description = db.Column(db.Text)
    status = db.Column(db.String(20), default=ReportStatus.PENDING.value)
    admin_notes = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relacionamentos
    user = db.relationship('User', backref='reports', lazy=True)
    
    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'user': self.user.name if self.user else None,
            'content_type': self.content_type,
            'content_id': self.content_id,
            'report_type': self.report_type,
            'description': self.description,
            'status': self.status,
            'admin_notes': self.admin_notes,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }

class User(db.Model):
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    name = db.Column(db.String(100), nullable=False)
    phone = db.Column(db.String(20))
    logo_url = db.Column(db.String(500))
    is_active = db.Column(db.Boolean, default=True)
    is_admin = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relacionamentos
    favorites = db.relationship('Favorite', backref='user', lazy=True, cascade='all, delete-orphan')
    contacts = db.relationship('Contact', backref='user', lazy=True)
    
    def set_password(self, password):
        self.password_hash = generate_password_hash(password)
    
    def check_password(self, password):
        return check_password_hash(self.password_hash, password)
    
    def generate_token(self):
        return create_access_token(identity=f'user_{self.id}', additional_claims={'type': 'user'})
    
    def to_dict(self):
        return {
            'id': self.id,
            'email': self.email,
            'name': self.name,
            'phone': self.phone,
            'logo_url': self.logo_url,
            'is_active': self.is_active,
            'is_admin': self.is_admin,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }

class Company(db.Model):
    __tablename__ = 'companies'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(200), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    phone = db.Column(db.String(20))
    cnpj = db.Column(db.String(18), unique=True)
    address = db.Column(db.Text)
    city = db.Column(db.String(100))
    state = db.Column(db.String(2))
    zip_code = db.Column(db.String(10))
    description = db.Column(db.Text)
    logo_url = db.Column(db.String(500))
    website = db.Column(db.String(200))
    whatsapp = db.Column(db.String(20))
    instagram = db.Column(db.String(100))
    facebook = db.Column(db.String(100))
    is_active = db.Column(db.Boolean, default=True)
    is_verified = db.Column(db.Boolean, default=False)
    plan_id = db.Column(db.Integer, db.ForeignKey('plans.id'))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relacionamentos
    plan = db.relationship('Plan', backref='companies')
    vehicles = db.relationship('Vehicle', backref='company', lazy=True, cascade='all, delete-orphan')
    contacts = db.relationship('Contact', backref='company', lazy=True)
    
    def set_password(self, password):
        self.password_hash = generate_password_hash(password)
    
    def check_password(self, password):
        return check_password_hash(self.password_hash, password)
    
    def generate_token(self):
        return create_access_token(identity=f'company_{self.id}', additional_claims={'type': 'company'})
    
    def to_dict(self):
        try:
            plan_data = self.plan.to_dict() if self.plan else None
        except Exception as e:
            print(f"Erro ao serializar plan: {e}")
            plan_data = None
            
        return {
            'id': self.id,
            'name': self.name,
            'email': self.email,
            'phone': self.phone,
            'cnpj': self.cnpj,
            'address': self.address,
            'city': self.city,
            'state': self.state,
            'zip_code': self.zip_code,
            'description': self.description,
            'logo_url': self.logo_url,
            'website': self.website,
            'whatsapp': self.whatsapp,
            'instagram': self.instagram,
            'facebook': self.facebook,
            'is_active': self.is_active,
            'is_verified': self.is_verified,
            'plan': plan_data,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }

class Plan(db.Model):
    __tablename__ = 'plans'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    description = db.Column(db.Text)
    price = db.Column(db.Numeric(10, 2), nullable=False)
    vehicle_limit = db.Column(db.Integer, default=10)
    featured_vehicles = db.Column(db.Integer, default=0)
    analytics = db.Column(db.Boolean, default=False)
    priority_support = db.Column(db.Boolean, default=False)
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'description': self.description,
            'price': float(self.price) if self.price is not None else 0.0,
            'vehicle_limit': self.vehicle_limit,
            'featured_vehicles': self.featured_vehicles,
            'analytics': self.analytics,
            'priority_support': self.priority_support,
            'is_active': self.is_active,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class Vehicle(db.Model):
    __tablename__ = 'vehicles'
    
    id = db.Column(db.Integer, primary_key=True)
    company_id = db.Column(db.Integer, db.ForeignKey('companies.id'), nullable=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    vehicle_type = db.Column(db.String(20), default='car', index=True)  # car, motorcycle, suv, truck, van, bus, other
    brand = db.Column(db.String(50), nullable=False, index=True)
    model = db.Column(db.String(100), nullable=False, index=True)
    year = db.Column(db.Integer, nullable=False, index=True)
    mileage = db.Column(db.Integer)
    fuel_type = db.Column(db.String(20), index=True)  # Gasolina, Álcool, Flex, Diesel, Elétrico, Híbrido
    transmission = db.Column(db.String(20))  # Manual, Automático, CVT
    color = db.Column(db.String(30))
    doors = db.Column(db.Integer)
    price = db.Column(db.Numeric(12, 2), nullable=False, index=True)
    is_featured = db.Column(db.Boolean, default=False)
    is_active = db.Column(db.Boolean, default=True)
    deleted_by = db.Column(db.Integer, nullable=True)  # ID do usuário/empresa que deletou
    views_count = db.Column(db.Integer, default=0)
    whatsapp_contact_count = db.Column(db.Integer, default=0) # Novo campo
    images = db.Column(db.Text)  # JSON array de URLs das imagens
    
    # Campos específicos por tipo de veículo
    car_body_type = db.Column(db.String(30))  # hatchback, sedan, coupe, etc.
    engine_displacement = db.Column(db.Float)  # em litros para carros, cc para motos
    engine_power = db.Column(db.Integer)  # em CV
    vehicle_condition = db.Column(db.String(20))  # new, used, salvage, rebuilt
    seating_capacity = db.Column(db.Integer)
    air_conditioning = db.Column(db.Boolean, default=False)
    abs = db.Column(db.Boolean, default=False)
    airbag_driver = db.Column(db.Boolean, default=False)
    airbag_passenger = db.Column(db.Boolean, default=False)
    power_steering = db.Column(db.Boolean, default=False)
    electric_windows = db.Column(db.Boolean, default=False)
    central_locking = db.Column(db.Boolean, default=False)
    alarm_system = db.Column(db.Boolean, default=False)
    bluetooth = db.Column(db.Boolean, default=False)
    parking_sensors = db.Column(db.Boolean, default=False)
    rearview_camera = db.Column(db.Boolean, default=False)
    leather_seats = db.Column(db.Boolean, default=False)
    
    # Campos específicos para motos
    motorcycle_category = db.Column(db.String(30))  # street, sport, cruiser, etc.
    engine_cylinders = db.Column(db.Integer)
    seat_height = db.Column(db.Integer)  # em mm
    dry_weight = db.Column(db.Integer)  # em kg
    abs_moto = db.Column(db.Boolean, default=False)
    traction_control_moto = db.Column(db.Boolean, default=False)
    cruise_control = db.Column(db.Boolean, default=False)
    heated_grips = db.Column(db.Boolean, default=False)
    quick_shifter = db.Column(db.Boolean, default=False)
    passenger_seat = db.Column(db.Boolean, default=False)
    saddlebags = db.Column(db.Boolean, default=False)
    top_case = db.Column(db.Boolean, default=False)
    crash_protection = db.Column(db.Boolean, default=False)
    
    # Campos específicos para SUVs
    suv_category = db.Column(db.String(30))  # compact, mid-size, etc.
    off_road_capability = db.Column(db.String(10))  # 2wd, 4wd, awd
    towing_capacity = db.Column(db.Integer)  # em kg
    payload_capacity = db.Column(db.Integer)  # em kg
    third_row_seating = db.Column(db.Boolean, default=False)
    differential_lock = db.Column(db.Boolean, default=False)
    low_range = db.Column(db.Boolean, default=False)
    hill_descent_control = db.Column(db.Boolean, default=False)
    roof_rails = db.Column(db.Boolean, default=False)
    power_liftgate = db.Column(db.Boolean, default=False)
    panoramic_sunroof = db.Column(db.Boolean, default=False)
    running_boards = db.Column(db.Boolean, default=False)
    
    # Campos específicos para caminhões
    truck_category = db.Column(db.String(30))  # light, medium, heavy, etc.
    truck_type = db.Column(db.String(30))  # pickup, box_truck, etc.
    gvw = db.Column(db.Integer)  # Peso bruto total em kg
    payload = db.Column(db.Integer)  # Capacidade de carga em kg
    axles = db.Column(db.Integer)
    wheel_drive = db.Column(db.String(10))  # 4x2, 4x4, 6x2, etc.
    sleeper_cab = db.Column(db.Boolean, default=False)
    air_suspension = db.Column(db.Boolean, default=False)
    cruise_control_truck = db.Column(db.Boolean, default=False)
    
    # Campos específicos para vans/ônibus
    van_category = db.Column(db.String(30))  # passenger, cargo, etc.
    passenger_capacity = db.Column(db.Integer)
    cargo_volume = db.Column(db.Float)  # em m³
    sliding_door = db.Column(db.Boolean, default=False)
    ramp_access = db.Column(db.Boolean, default=False)
    wheelchair_accessible = db.Column(db.Boolean, default=False)
    
    created_at = db.Column(db.DateTime, default=datetime.utcnow, index=True)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relacionamentos
    contacts = db.relationship('Contact', backref='vehicle', lazy=True)
    user = db.relationship('User', backref='vehicles', lazy=True)
    favorites = db.relationship('Favorite', backref='vehicle', lazy=True, cascade='all, delete-orphan')
    
    def set_images(self, image_urls):
        self.images = json.dumps(image_urls)
    
    def get_images(self):
        if self.images:
            return json.loads(self.images)
        return []
    
    def add_view(self):
        """Incrementa o contador de visualizações. Não faz commit."""
        if self.views_count is None:
            self.views_count = 0
        self.views_count += 1
    
    def to_dict(self):
        # Determinar o criador do anúncio (empresa ou usuário)
        creator_type = 'company' if self.company_id else 'user'
        creator_name = self.company.name if self.company_id else (self.user.name if self.user_id else 'Desconhecido')
        creator_id = self.company_id if self.company_id else self.user_id
        
        return {
            'id': self.id,
            'company_id': self.company_id,
            'user_id': self.user_id,
            'company': self.company.to_dict() if self.company else None,
            'user': self.user.to_dict() if self.user else None,
            'creator_type': creator_type,
            'creator_name': creator_name,
            'creator_id': creator_id,
            'title': self.title,
            'description': self.description,
            'brand': self.brand,
            'model': self.model,
            'year': self.year,
            'mileage': self.mileage,
            'fuel_type': self.fuel_type,
            'transmission': self.transmission,
            'color': self.color,
            'doors': self.doors,
            'price': float(self.price) if self.price else 0,
            'is_featured': self.is_featured,
            'is_active': self.is_active,
            'views_count': self.views_count,
            'whatsapp_contact_count': self.whatsapp_contact_count,
            'images': self.get_images(),
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }

class Contact(db.Model):
    __tablename__ = 'contacts'
    
    id = db.Column(db.Integer, primary_key=True)
    vehicle_id = db.Column(db.Integer, db.ForeignKey('vehicles.id'), nullable=False)
    company_id = db.Column(db.Integer, db.ForeignKey('companies.id'), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'))
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), nullable=False)
    phone = db.Column(db.String(20))
    message = db.Column(db.Text)
    contact_type = db.Column(db.String(20), default='interest')  # interest, question, visit
    status = db.Column(db.String(20), default='new')  # new, contacted, converted, lost
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'vehicle_id': self.vehicle_id,
            'vehicle': self.vehicle.to_dict() if self.vehicle else None,
            'company_id': self.company_id,
            'company': self.company.to_dict() if self.company else None,
            'user_id': self.user_id,
            'user': self.user.to_dict() if self.user else None,
            'name': self.name,
            'email': self.email,
            'phone': self.phone,
            'message': self.message,
            'contact_type': self.contact_type,
            'status': self.status,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class Favorite(db.Model):
    __tablename__ = 'favorites'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    vehicle_id = db.Column(db.Integer, db.ForeignKey('vehicles.id'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Garantir que um usuário não pode favoritar o mesmo veículo duas vezes
    __table_args__ = (db.UniqueConstraint('user_id', 'vehicle_id', name='unique_user_vehicle_favorite'),)
    
    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'vehicle_id': self.vehicle_id,
            'vehicle': self.vehicle.to_dict() if self.vehicle else None,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class Land(db.Model):
    __tablename__ = 'lands'

    id = db.Column(db.Integer, primary_key=True)
    company_id = db.Column(db.Integer, db.ForeignKey('companies.id'), nullable=False)
    company = db.relationship('Company', backref='lands', lazy='select')
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)

    # Medidas e zoneamento
    total_area_sqm = db.Column(db.Numeric(12, 2), nullable=True)
    front_m = db.Column(db.Numeric(10, 2))
    back_m = db.Column(db.Numeric(10, 2))
    zoning = db.Column(db.String(50))  # residencial, comercial, rural, industrial
    soil_type = db.Column(db.String(100))

    # Infraestrutura
    has_water = db.Column(db.Boolean, default=False)
    has_electricity = db.Column(db.Boolean, default=False)
    has_sewage = db.Column(db.Boolean, default=False)
    has_paving = db.Column(db.Boolean, default=False)
    has_sanitation = db.Column(db.Boolean, default=False)

    # Outras infos
    distances_notes = db.Column(db.Text)  # proximidades/observações
    iptu_estimated = db.Column(db.Numeric(12, 2))
    documents = db.Column(db.Text)  # JSON array de URLs de documentos
    images = db.Column(db.Text)     # JSON array de URLs de imagens
    videos = db.Column(db.Text)     # JSON array de URLs de vídeos

    price_total = db.Column(db.Numeric(14, 2), nullable=True)
    price_per_sqm = db.Column(db.Numeric(14, 2), nullable=True)
    status = db.Column(db.String(20), default='for_sale')  # for_sale, exchange, reserved
    financing_available = db.Column(db.Boolean, default=False)
    financing_details = db.Column(db.Text)

    # Métricas e flags
    is_featured = db.Column(db.Boolean, default=False)
    is_active = db.Column(db.Boolean, default=True)
    views_count = db.Column(db.Integer, default=0)
    whatsapp_contact_count = db.Column(db.Integer, default=0)

    created_at = db.Column(db.DateTime, default=datetime.utcnow, index=True)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def set_images(self, urls):
        self.images = json.dumps(urls)

    def get_images(self):
        return json.loads(self.images) if self.images else []

    def set_documents(self, urls):
        self.documents = json.dumps(urls)

    def get_documents(self):
        return json.loads(self.documents) if self.documents else []

    def get_videos(self):
        return json.loads(self.videos) if self.videos else []

    def add_view(self):
        if self.views_count is None:
            self.views_count = 0
        self.views_count += 1

    def to_dict(self):
        try:
            return {
                'id': self.id,
                'company_id': self.company_id,
                'company': self.company.to_dict() if self.company else None,
                'title': self.title,
                'description': self.description,
                'status': self.status,
                'is_featured': self.is_featured,
                'is_active': self.is_active,
                'created_at': self.created_at.isoformat() if self.created_at else None,
                'updated_at': self.updated_at.isoformat() if self.updated_at else None,
                
                # Medidas e zoneamento
                'total_area_sqm': float(self.total_area_sqm) if self.total_area_sqm is not None else None,
                'front_m': float(self.front_m) if self.front_m is not None else None,
                'back_m': float(self.back_m) if self.back_m is not None else None,
                'zoning': self.zoning,
                'soil_type': self.soil_type,
                
                # Infraestrutura
                'has_water': self.has_water,
                'has_electricity': self.has_electricity,
                'has_sewage': self.has_sewage,
                'has_paving': self.has_paving,
                'has_sanitation': self.has_sanitation,
                'distances_notes': self.distances_notes,
                'iptu_estimated': float(self.iptu_estimated) if self.iptu_estimated is not None else None,
                
                # Preços
                'price_total': float(self.price_total) if self.price_total is not None else None,
                'price_per_sqm': float(self.price_per_sqm) if self.price_per_sqm is not None else None,
                
                # Financiamento
                'financing_available': self.financing_available,
                'financing_details': self.financing_details,
                
                # Documentos e mídia
                'documents': self.get_documents(),
                'images': self.get_images(),
                'videos': self.get_videos() if hasattr(self, 'get_videos') else [],
                
                # Métricas
                'views_count': self.views_count or 0,
                'whatsapp_contact_count': self.whatsapp_contact_count or 0,
                
                # Completeness
                'completeness': getattr(self, 'completeness', 0)
            }
        except Exception as e:
            print(f"Erro no to_dict do Land: {e}")
            return {
                'id': self.id,
                'title': self.title,
                'description': self.description,
                'error': str(e)
            }

class RealEstate(db.Model):
    __tablename__ = 'real_estates'

    id = db.Column(db.Integer, primary_key=True)
    company_id = db.Column(db.Integer, db.ForeignKey('companies.id'), nullable=False)
    company = db.relationship('Company', backref='real_estates', lazy='select')
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    property_type = db.Column(db.String(50))  # apartment, house, store, warehouse, etc.

    # Áreas e cômodos
    built_area_sqm = db.Column(db.Numeric(12, 2))
    usable_area_sqm = db.Column(db.Numeric(12, 2))
    bedrooms = db.Column(db.Integer)
    bathrooms = db.Column(db.Integer)
    parking_spaces = db.Column(db.Integer)

    floor_number = db.Column(db.Integer)
    hoa_fee = db.Column(db.Numeric(12, 2))  # condomínio
    iptu = db.Column(db.Numeric(12, 2))

    # Características
    has_balcony = db.Column(db.Boolean, default=False)
    has_suite = db.Column(db.Boolean, default=False)
    has_elevator = db.Column(db.Boolean, default=False)
    has_pool = db.Column(db.Boolean, default=False)
    has_barbecue = db.Column(db.Boolean, default=False)
    floor_type = db.Column(db.String(50))
    finish_level = db.Column(db.String(50))

    # Endereço e proximidades
    address = db.Column(db.Text)
    proximity_notes = db.Column(db.Text)

    # Documentação
    has_habite_se = db.Column(db.Boolean, default=False)
    registry_info = db.Column(db.Text)
    documents = db.Column(db.Text)  # JSON array

    # Visitas
    visit_availability = db.Column(db.Text)

    # Mídia e preço
    images = db.Column(db.Text)  # JSON array
    videos = db.Column(db.Text)  # JSON array
    price_total = db.Column(db.Numeric(14, 2), nullable=True)

    # Métricas e flags
    is_featured = db.Column(db.Boolean, default=False)
    is_active = db.Column(db.Boolean, default=True)
    views_count = db.Column(db.Integer, default=0)
    whatsapp_contact_count = db.Column(db.Integer, default=0)

    created_at = db.Column(db.DateTime, default=datetime.utcnow, index=True)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def set_images(self, urls):
        self.images = json.dumps(urls)

    def get_images(self):
        return json.loads(self.images) if self.images else []

    def set_documents(self, urls):
        self.documents = json.dumps(urls)

    def get_documents(self):
        return json.loads(self.documents) if self.documents else []

    def get_videos(self):
        return json.loads(self.videos) if self.videos else []

    def add_view(self):
        if self.views_count is None:
            self.views_count = 0
        self.views_count += 1

    def to_dict(self):
        return {
            'id': self.id,
            'company_id': self.company_id,
            'company': self.company.to_dict() if self.company else None,
            'title': self.title,
            'description': self.description,
            'property_type': self.property_type,
            'built_area_sqm': float(self.built_area_sqm) if self.built_area_sqm is not None else None,
            'usable_area_sqm': float(self.usable_area_sqm) if self.usable_area_sqm is not None else None,
            'bedrooms': self.bedrooms,
            'bathrooms': self.bathrooms,
            'parking_spaces': self.parking_spaces,
            'floor_number': self.floor_number,
            'hoa_fee': float(self.hoa_fee) if self.hoa_fee is not None else None,
            'iptu': float(self.iptu) if self.iptu is not None else None,
            'has_balcony': self.has_balcony,
            'has_suite': self.has_suite,
            'has_elevator': self.has_elevator,
            'has_pool': self.has_pool,
            'has_barbecue': self.has_barbecue,
            'floor_type': self.floor_type,
            'finish_level': self.finish_level,
            'address': self.address,
            'proximity_notes': self.proximity_notes,
            'has_habite_se': self.has_habite_se,
            'registry_info': self.registry_info,
            'documents': self.get_documents(),
            'images': self.get_images(),
            'videos': json.loads(self.videos) if self.videos else [],
            'price_total': float(self.price_total) if self.price_total is not None else 0.0,
            'is_featured': self.is_featured,
            'is_active': self.is_active,
            'views_count': self.views_count,
            'whatsapp_contact_count': self.whatsapp_contact_count,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }