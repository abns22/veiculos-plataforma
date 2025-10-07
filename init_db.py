#!/usr/bin/env python3
"""
Script para inicializar o banco de dados com dados de exemplo
"""

from app import app, db
from models import User, Company, Vehicle, Plan, Contact, Favorite
from datetime import datetime
import json

def create_sample_data():
    """Criar dados de exemplo para desenvolvimento"""
    
    with app.app_context():
        # Criar tabelas se não existirem
        print("Criando tabelas...")
        db.create_all()
        
        # Limpar dados existentes (se as tabelas já existirem)
        print("Limpando dados existentes...")
        try:
            db.drop_all()
            db.create_all()
        except Exception as e:
            print(f"Aviso: {e}")
            print("Continuando com a criação dos dados...")
        
        # Criar planos
        print("Criando planos...")
        plans = [
            Plan(
                name="Básico",
                description="Plano básico para pequenas empresas",
                price=99.90,
                vehicle_limit=10,
                featured_vehicles=2,
                analytics=False,
                priority_support=False
            ),
            Plan(
                name="Premium",
                description="Plano premium com recursos avançados",
                price=199.90,
                vehicle_limit=50,
                featured_vehicles=10,
                analytics=True,
                priority_support=True
            ),
            Plan(
                name="Enterprise",
                description="Plano enterprise para grandes concessionárias",
                price=399.90,
                vehicle_limit=200,
                featured_vehicles=50,
                analytics=True,
                priority_support=True
            )
        ]
        
        for plan in plans:
            db.session.add(plan)
        
        db.session.commit()
        
        # Criar usuários de exemplo
        print("Criando usuários...")
        users = [
            User(
                email="usuario1@email.com",
                name="João Silva",
                phone="(11) 99999-1111"
            ),
            User(
                email="usuario2@email.com",
                name="Maria Santos",
                phone="(11) 99999-2222"
            ),
            User(
                email="alfredo_gi@hotmail.com",
                name="Alfredo - Administrador",
                phone="(11) 99999-0000",
                is_admin=True
            )
        ]
        
        for user in users:
            if user.email == "alfredo_gi@hotmail.com":
                user.set_password("icloudbz12031994@lF")
            else:
                user.set_password("123456")
            db.session.add(user)
        
        db.session.commit()
        
        # Criar empresas de exemplo
        print("Criando empresas...")
        companies = [
            Company(
                name="Auto Center São Paulo",
                email="contato@autocentersp.com",
                phone="(11) 3333-1111",
                cnpj="12.345.678/0001-90",
                address="Rua das Flores, 123",
                city="São Paulo",
                state="SP",
                zip_code="01234-567",
                description="Especializada em veículos seminovos de qualidade",
                website="https://autocentersp.com",
                whatsapp="(11) 99999-3333",
                instagram="@autocentersp",
                facebook="AutoCenterSP",
                is_verified=True,
                plan_id=2  # Premium
            ),
            Company(
                name="Carros Premium RJ",
                email="vendas@carrospremium.com",
                phone="(21) 3333-2222",
                cnpj="98.765.432/0001-10",
                address="Av. Copacabana, 456",
                city="Rio de Janeiro",
                state="RJ",
                zip_code="22000-000",
                description="Veículos de luxo e premium",
                website="https://carrospremium.com",
                whatsapp="(21) 99999-4444",
                instagram="@carrospremium",
                is_verified=True,
                plan_id=3  # Enterprise
            ),
            Company(
                name="Auto Popular BH",
                email="contato@autopopular.com",
                phone="(31) 3333-3333",
                cnpj="11.222.333/0001-44",
                address="Rua da Liberdade, 789",
                city="Belo Horizonte",
                state="MG",
                zip_code="30000-000",
                description="Carros populares e econômicos",
                whatsapp="(31) 99999-5555",
                is_verified=False,
                plan_id=1  # Básico
            )
        ]
        
        for company in companies:
            company.set_password("123456")
            db.session.add(company)
        
        db.session.commit()
        
        # Criar veículos de exemplo
        print("Criando veículos...")
        vehicles = [
            # Auto Center São Paulo
            Vehicle(
                company_id=1,
                title="Honda Civic 2020 - Automático",
                description="Honda Civic em excelente estado, único dono, revisões em dia. Carro completo com ar condicionado, direção hidráulica, vidros elétricos, trava elétrica e alarme.",
                brand="Honda",
                model="Civic",
                year=2020,
                mileage=45000,
                fuel_type="Flex",
                transmission="Automático",
                color="Prata",
                doors=4,
                price=85000.00,
                is_featured=True,
                images=json.dumps([
                    "/uploads/vehicles/1/civic1.jpg",
                    "/uploads/vehicles/1/civic2.jpg",
                    "/uploads/vehicles/1/civic3.jpg"
                ])
            ),
            Vehicle(
                company_id=1,
                title="Toyota Corolla 2019 - Manual",
                description="Toyota Corolla 2019, carro conservado, sem sinistros. Equipado com ar condicionado, direção elétrica, vidros elétricos e sistema de som.",
                brand="Toyota",
                model="Corolla",
                year=2019,
                mileage=52000,
                fuel_type="Flex",
                transmission="Manual",
                color="Branco",
                doors=4,
                price=78000.00,
                is_featured=False,
                images=json.dumps([
                    "/uploads/vehicles/2/corolla1.jpg",
                    "/uploads/vehicles/2/corolla2.jpg"
                ])
            ),
            Vehicle(
                company_id=1,
                title="Volkswagen Golf 2021 - Automático",
                description="Volkswagen Golf 2021, carro seminovo, ainda na garantia. Equipamentos de série completos, carro de garagem.",
                brand="Volkswagen",
                model="Golf",
                year=2021,
                mileage=15000,
                fuel_type="Flex",
                transmission="Automático",
                color="Azul",
                doors=4,
                price=95000.00,
                is_featured=True,
                images=json.dumps([
                    "/uploads/vehicles/3/golf1.jpg",
                    "/uploads/vehicles/3/golf2.jpg",
                    "/uploads/vehicles/3/golf3.jpg",
                    "/uploads/vehicles/3/golf4.jpg"
                ])
            ),
            
            # Carros Premium RJ
            Vehicle(
                company_id=2,
                title="BMW 320i 2020 - Automático",
                description="BMW 320i 2020, carro de luxo em perfeito estado. Equipamentos premium, bancos de couro, teto solar, sistema de som premium.",
                brand="BMW",
                model="320i",
                year=2020,
                mileage=30000,
                fuel_type="Flex",
                transmission="Automático",
                color="Preto",
                doors=4,
                price=180000.00,
                is_featured=True,
                images=json.dumps([
                    "/uploads/vehicles/4/bmw1.jpg",
                    "/uploads/vehicles/4/bmw2.jpg",
                    "/uploads/vehicles/4/bmw3.jpg"
                ])
            ),
            Vehicle(
                company_id=2,
                title="Mercedes-Benz C200 2019 - Automático",
                description="Mercedes-Benz C200 2019, carro de luxo alemão. Equipamentos de série completos, carro de garagem, único dono.",
                brand="Mercedes-Benz",
                model="C200",
                year=2019,
                mileage=25000,
                fuel_type="Flex",
                transmission="Automático",
                color="Branco",
                doors=4,
                price=165000.00,
                is_featured=True,
                images=json.dumps([
                    "/uploads/vehicles/5/mercedes1.jpg",
                    "/uploads/vehicles/5/mercedes2.jpg"
                ])
            ),
            
            # Auto Popular BH
            Vehicle(
                company_id=3,
                title="Chevrolet Onix 2018 - Manual",
                description="Chevrolet Onix 2018, carro popular em bom estado. Ideal para quem busca economia e confiabilidade.",
                brand="Chevrolet",
                model="Onix",
                year=2018,
                mileage=60000,
                fuel_type="Flex",
                transmission="Manual",
                color="Vermelho",
                doors=4,
                price=45000.00,
                is_featured=False,
                images=json.dumps([
                    "/uploads/vehicles/6/onix1.jpg",
                    "/uploads/vehicles/6/onix2.jpg"
                ])
            ),
            Vehicle(
                company_id=3,
                title="Fiat Argo 2019 - Manual",
                description="Fiat Argo 2019, carro econômico e confiável. Revisões em dia, pneus novos, pronto para uso.",
                brand="Fiat",
                model="Argo",
                year=2019,
                mileage=40000,
                fuel_type="Flex",
                transmission="Manual",
                color="Cinza",
                doors=4,
                price=52000.00,
                is_featured=False,
                images=json.dumps([
                    "/uploads/vehicles/7/argo1.jpg",
                    "/uploads/vehicles/7/argo2.jpg"
                ])
            ),
            Vehicle(
                company_id=3,
                title="Renault Sandero 2020 - Manual",
                description="Renault Sandero 2020, carro popular com bom custo-benefício. Equipamentos básicos, carro conservado.",
                brand="Renault",
                model="Sandero",
                year=2020,
                mileage=35000,
                fuel_type="Flex",
                transmission="Manual",
                color="Azul",
                doors=4,
                price=48000.00,
                is_featured=False,
                images=json.dumps([
                    "/uploads/vehicles/8/sandero1.jpg"
                ])
            )
        ]
        
        for vehicle in vehicles:
            db.session.add(vehicle)
        
        db.session.commit()
        
        # Criar alguns contatos de exemplo
        print("Criando contatos...")
        contacts = [
            Contact(
                vehicle_id=1,
                company_id=1,
                user_id=1,
                name="João Silva",
                email="usuario1@email.com",
                phone="(11) 99999-1111",
                message="Gostaria de mais informações sobre o Honda Civic. Qual o valor à vista?",
                contact_type="interest",
                status="new"
            ),
            Contact(
                vehicle_id=4,
                company_id=2,
                user_id=2,
                name="Maria Santos",
                email="usuario2@email.com",
                phone="(11) 99999-2222",
                message="O BMW ainda está disponível? Posso agendar uma visita?",
                contact_type="visit",
                status="contacted"
            ),
            Contact(
                vehicle_id=6,
                company_id=3,
                name="Pedro Costa",
                email="pedro@email.com",
                phone="(31) 99999-6666",
                message="Interesse no Onix. Qual a documentação necessária?",
                contact_type="question",
                status="new"
            )
        ]
        
        for contact in contacts:
            db.session.add(contact)
        
        db.session.commit()
        
        # Criar alguns favoritos de exemplo
        print("Criando favoritos...")
        favorites = [
            Favorite(user_id=1, vehicle_id=1),
            Favorite(user_id=1, vehicle_id=3),
            Favorite(user_id=2, vehicle_id=4),
            Favorite(user_id=2, vehicle_id=5)
        ]
        
        for favorite in favorites:
            db.session.add(favorite)
        
        db.session.commit()
        
        print("✅ Dados de exemplo criados com sucesso!")
        print("\n📊 Resumo:")
        print(f"- {len(plans)} planos criados")
        print(f"- {len(users)} usuários criados")
        print(f"- {len(companies)} empresas criadas")
        print(f"- {len(vehicles)} veículos criados")
        print(f"- {len(contacts)} contatos criados")
        print(f"- {len(favorites)} favoritos criados")
        
        print("\n🔑 Credenciais de acesso:")
        print("Usuários:")
        print("- usuario1@email.com / 123456")
        print("- usuario2@email.com / 123456")
        print("- admin@veiculos.com / 123456 (admin)")
        print("\nEmpresas:")
        print("- contato@autocentersp.com / 123456")
        print("- vendas@carrospremium.com / 123456")
        print("- contato@autopopular.com / 123456")

if __name__ == "__main__":
    create_sample_data()
