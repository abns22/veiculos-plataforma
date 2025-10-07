#!/usr/bin/env python3
"""
Teste simples para verificar dados no banco
"""

from app import app
from models import db, Vehicle, RealEstate, Land, Company

def test_database():
    """Testar dados no banco"""
    with app.app_context():
        print("🔍 Verificando dados no banco...")
        
        # Verificar empresas
        companies = Company.query.all()
        print(f"📊 Empresas: {len(companies)}")
        for company in companies[:3]:
            print(f"   - {company.name} ({company.email})")
        
        # Verificar veículos
        vehicles = Vehicle.query.filter_by(is_active=True).all()
        print(f"🚗 Veículos ativos: {len(vehicles)}")
        for vehicle in vehicles[:3]:
            print(f"   - {vehicle.title} - R$ {vehicle.price}")
        
        # Verificar imóveis
        real_estates = RealEstate.query.filter_by(is_active=True).all()
        print(f"🏠 Imóveis ativos: {len(real_estates)}")
        for real_estate in real_estates[:3]:
            print(f"   - {real_estate.title} - R$ {real_estate.price_total}")
        
        # Verificar terrenos
        lands = Land.query.filter_by(is_active=True).all()
        print(f"🏞️ Terrenos ativos: {len(lands)}")
        for land in lands[:3]:
            print(f"   - {land.title} - R$ {land.price_total}")
        
        # Verificar se há dados de teste
        test_company = Company.query.filter_by(email='teste@empresa.com').first()
        if test_company:
            print(f"\n✅ Empresa de teste encontrada: {test_company.name}")
            
            # Veículos da empresa de teste
            test_vehicles = Vehicle.query.filter_by(company_id=test_company.id, is_active=True).all()
            print(f"   🚗 Veículos: {len(test_vehicles)}")
            
            # Imóveis da empresa de teste
            test_real_estates = RealEstate.query.filter_by(company_id=test_company.id, is_active=True).all()
            print(f"   🏠 Imóveis: {len(test_real_estates)}")
            
            # Terrenos da empresa de teste
            test_lands = Land.query.filter_by(company_id=test_company.id, is_active=True).all()
            print(f"   🏞️ Terrenos: {len(test_lands)}")
        else:
            print("\n❌ Empresa de teste não encontrada")

if __name__ == '__main__':
    test_database()
