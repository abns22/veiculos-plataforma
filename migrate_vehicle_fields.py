#!/usr/bin/env python3
"""
Script para adicionar novos campos específicos por tipo de veículo ao modelo Vehicle
"""

from flask import Flask
from models import db, Vehicle
import os
from dotenv import load_dotenv

# Carregar variáveis de ambiente
load_dotenv()

app = Flask(__name__)

# Configuração do banco de dados
app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URL', 'mysql+pymysql://root:@localhost/veiculos_db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# Inicializar SQLAlchemy
db.init_app(app)

def migrate_vehicle_fields():
    """Adiciona novos campos específicos por tipo de veículo"""
    
    with app.app_context():
        try:
            # Verificar se o campo vehicle_type já existe
            with db.engine.connect() as conn:
                result = conn.execute(db.text("SHOW COLUMNS FROM vehicles LIKE 'vehicle_type'"))
                if not result.fetchone():
                    print("Adicionando campo vehicle_type...")
                    conn.execute(db.text("ALTER TABLE vehicles ADD COLUMN vehicle_type VARCHAR(20) DEFAULT 'car' AFTER description"))
                    conn.execute(db.text("ALTER TABLE vehicles ADD INDEX idx_vehicle_type (vehicle_type)"))
                    conn.commit()
                    print("✓ Campo vehicle_type adicionado")
                else:
                    print("✓ Campo vehicle_type já existe")
            
            # Campos específicos para carros
            car_fields = [
                ("car_body_type", "VARCHAR(30)"),
                ("engine_displacement", "FLOAT"),
                ("engine_power", "INT"),
                ("vehicle_condition", "VARCHAR(20)"),
                ("seating_capacity", "INT"),
                ("air_conditioning", "BOOLEAN DEFAULT FALSE"),
                ("abs", "BOOLEAN DEFAULT FALSE"),
                ("airbag_driver", "BOOLEAN DEFAULT FALSE"),
                ("airbag_passenger", "BOOLEAN DEFAULT FALSE"),
                ("power_steering", "BOOLEAN DEFAULT FALSE"),
                ("electric_windows", "BOOLEAN DEFAULT FALSE"),
                ("central_locking", "BOOLEAN DEFAULT FALSE"),
                ("alarm_system", "BOOLEAN DEFAULT FALSE"),
                ("bluetooth", "BOOLEAN DEFAULT FALSE"),
                ("parking_sensors", "BOOLEAN DEFAULT FALSE"),
                ("rearview_camera", "BOOLEAN DEFAULT FALSE"),
                ("leather_seats", "BOOLEAN DEFAULT FALSE"),
            ]
            
            # Campos específicos para motos
            motorcycle_fields = [
                ("motorcycle_category", "VARCHAR(30)"),
                ("engine_cylinders", "INT"),
                ("seat_height", "INT"),
                ("dry_weight", "INT"),
                ("abs_moto", "BOOLEAN DEFAULT FALSE"),
                ("traction_control_moto", "BOOLEAN DEFAULT FALSE"),
                ("cruise_control", "BOOLEAN DEFAULT FALSE"),
                ("heated_grips", "BOOLEAN DEFAULT FALSE"),
                ("quick_shifter", "BOOLEAN DEFAULT FALSE"),
                ("passenger_seat", "BOOLEAN DEFAULT FALSE"),
                ("saddlebags", "BOOLEAN DEFAULT FALSE"),
                ("top_case", "BOOLEAN DEFAULT FALSE"),
                ("crash_protection", "BOOLEAN DEFAULT FALSE"),
            ]
            
            # Campos específicos para SUVs
            suv_fields = [
                ("suv_category", "VARCHAR(30)"),
                ("off_road_capability", "VARCHAR(10)"),
                ("towing_capacity", "INT"),
                ("payload_capacity", "INT"),
                ("third_row_seating", "BOOLEAN DEFAULT FALSE"),
                ("differential_lock", "BOOLEAN DEFAULT FALSE"),
                ("low_range", "BOOLEAN DEFAULT FALSE"),
                ("hill_descent_control", "BOOLEAN DEFAULT FALSE"),
                ("roof_rails", "BOOLEAN DEFAULT FALSE"),
                ("power_liftgate", "BOOLEAN DEFAULT FALSE"),
                ("panoramic_sunroof", "BOOLEAN DEFAULT FALSE"),
                ("running_boards", "BOOLEAN DEFAULT FALSE"),
            ]
            
            # Campos específicos para caminhões
            truck_fields = [
                ("truck_category", "VARCHAR(30)"),
                ("truck_type", "VARCHAR(30)"),
                ("gvw", "INT"),
                ("payload", "INT"),
                ("axles", "INT"),
                ("wheel_drive", "VARCHAR(10)"),
                ("sleeper_cab", "BOOLEAN DEFAULT FALSE"),
                ("air_suspension", "BOOLEAN DEFAULT FALSE"),
                ("cruise_control_truck", "BOOLEAN DEFAULT FALSE"),
            ]
            
            # Campos específicos para vans/ônibus
            van_fields = [
                ("van_category", "VARCHAR(30)"),
                ("passenger_capacity", "INT"),
                ("cargo_volume", "FLOAT"),
                ("sliding_door", "BOOLEAN DEFAULT FALSE"),
                ("ramp_access", "BOOLEAN DEFAULT FALSE"),
                ("wheelchair_accessible", "BOOLEAN DEFAULT FALSE"),
            ]
            
            # Combinar todos os campos
            all_fields = car_fields + motorcycle_fields + suv_fields + truck_fields + van_fields
            
            # Adicionar campos que não existem
            with db.engine.connect() as conn:
                for field_name, field_type in all_fields:
                    result = conn.execute(db.text(f"SHOW COLUMNS FROM vehicles LIKE '{field_name}'"))
                    if not result.fetchone():
                        print(f"Adicionando campo {field_name}...")
                        conn.execute(db.text(f"ALTER TABLE vehicles ADD COLUMN {field_name} {field_type}"))
                        conn.commit()
                        print(f"✓ Campo {field_name} adicionado")
                    else:
                        print(f"✓ Campo {field_name} já existe")
            
            print("\n🎉 Migração concluída com sucesso!")
            print("Todos os campos específicos por tipo de veículo foram adicionados.")
            
        except Exception as e:
            print(f"❌ Erro durante a migração: {e}")
            return False
        
        return True

if __name__ == "__main__":
    print("🚀 Iniciando migração dos campos específicos por tipo de veículo...")
    migrate_vehicle_fields()
