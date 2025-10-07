from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity, get_jwt
from models import db, Company
from models_vip import UserCoins, VIPSubscription, HighlightedAd, Transaction, CoinPackage, VIPPlan
from datetime import datetime, timedelta
import os

# Configurar Stripe
try:
    import stripe
    stripe.api_key = 'sk_test_51S8W9yBovXXucFcUklSYFGnbzz5uo4af90gUttMaUlraEWrOVhBmoRiQKG8rdihWuaYsMb8MLuqBIJGE9PJiblZZ00Sr5X5ixv'
    STRIPE_AVAILABLE = True
    print("✅ Stripe configurado com sucesso!")
except ImportError:
    STRIPE_AVAILABLE = False
    print("⚠️ Stripe não instalado - funcionalidades de pagamento desabilitadas")

vip_bp = Blueprint('vip', __name__, url_prefix='/api/vip')

def convert_user_id(user_id):
    """Converter user_id para integer se necessário"""
    if isinstance(user_id, str) and user_id.startswith('company_'):
        return int(user_id.replace('company_', ''))
    elif isinstance(user_id, str):
        return int(user_id)
    return user_id

@vip_bp.route('/coins', methods=['GET'])
@jwt_required()
def get_user_coins():
    """Obter moedas do usuário"""
    try:
        user_id = convert_user_id(get_jwt_identity())
        
        # Buscar ou criar registro de moedas do usuário
        user_coins = UserCoins.query.filter_by(user_id=user_id).first()
        if not user_coins:
            user_coins = UserCoins(user_id=user_id)
            db.session.add(user_coins)
            db.session.commit()
        
        return jsonify(user_coins.to_dict()), 200
        
    except Exception as e:
        return jsonify({'error': 'Erro interno do servidor'}), 500

@vip_bp.route('/status', methods=['GET'])
@jwt_required()
def get_vip_status():
    """Obter status VIP do usuário"""
    try:
        user_id = convert_user_id(get_jwt_identity())
        
        # Buscar assinatura VIP ativa
        vip_subscription = VIPSubscription.query.filter_by(
            user_id=user_id,
            status='active'
        ).first()
        
        is_vip = vip_subscription and vip_subscription.is_active()
        
        return jsonify({
            'isVIP': is_vip,
            'subscription': vip_subscription.to_dict() if vip_subscription else None
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Erro interno do servidor'}), 500

@vip_bp.route('/plan', methods=['GET'])
def get_vip_plan():
    """Obter plano VIP ativo"""
    try:
        vip_plan = VIPPlan.query.filter_by(is_active=True).first()
        if not vip_plan:
            # Retornar plano padrão se não existir no banco
            return jsonify({
                'id': 1,
                'name': 'Plano VIP',
                'price': 69.90,
                'coinsIncluded': 5,
                'benefits': [
                    'Selo Premium em todos os anúncios',
                    '5 moedas de destaque por mês',
                    'Preço especial: R$ 14,90 por moeda adicional',
                    'Suporte prioritário'
                ],
                'isActive': True
            }), 200
        
        return jsonify(vip_plan.to_dict()), 200
        
    except Exception as e:
        print(f"Erro na rota /plan: {e}")
        return jsonify({'error': 'Erro interno do servidor'}), 500

@vip_bp.route('/packages', methods=['GET'])
def get_coin_packages():
    """Obter pacotes de moedas disponíveis"""
    try:
        packages = CoinPackage.query.filter_by(is_active=True).all()
        if not packages:
            # Retornar pacotes padrão se não existirem no banco
            return jsonify([
                {
                    'id': 1,
                    'name': '1 Moeda',
                    'coins': 1,
                    'price': 19.90,
                    'pricePerCoin': 19.90,
                    'description': '1 moeda de destaque',
                    'isPopular': False,
                    'isActive': True
                },
                {
                    'id': 2,
                    'name': '3 Moedas',
                    'coins': 3,
                    'price': 53.70,
                    'pricePerCoin': 17.90,
                    'description': '3 moedas de destaque',
                    'isPopular': True,
                    'isActive': True
                },
                {
                    'id': 3,
                    'name': '5 Moedas',
                    'coins': 5,
                    'price': 74.50,
                    'pricePerCoin': 14.90,
                    'description': '5 moedas de destaque',
                    'isPopular': False,
                    'isActive': True
                }
            ]), 200
        
        return jsonify([pkg.to_dict() for pkg in packages]), 200
        
    except Exception as e:
        return jsonify({'error': 'Erro interno do servidor'}), 500

@vip_bp.route('/highlighted-ads', methods=['GET'])
@jwt_required()
def get_highlighted_ads():
    """Obter anúncios destacados do usuário"""
    try:
        user_id = convert_user_id(get_jwt_identity())
        
        highlighted_ads = HighlightedAd.query.filter_by(
            user_id=user_id,
            is_active=True
        ).all()
        
        # Filtrar anúncios expirados
        active_ads = [ad for ad in highlighted_ads if not ad.is_expired()]
        
        return jsonify([ad.to_dict() for ad in active_ads]), 200
        
    except Exception as e:
        return jsonify({'error': 'Erro interno do servidor'}), 500

@vip_bp.route('/highlight-ad', methods=['POST'])
@jwt_required()
def highlight_ad():
    """Destacar um anúncio"""
    try:
        user_id = convert_user_id(get_jwt_identity())
        data = request.get_json()
        
        ad_id = data.get('adId')
        ad_type = data.get('adType')  # vehicle, real_estate, land
        coin_type = data.get('coinType', 'vip')  # purchased, vip
        
        if not ad_id or not ad_type:
            return jsonify({'error': 'ID do anúncio e tipo são obrigatórios'}), 400
        
        # Verificar se o usuário tem moedas suficientes
        user_coins = UserCoins.query.filter_by(user_id=user_id).first()
        if not user_coins or user_coins.total_coins < 1:
            return jsonify({'error': 'Moedas insuficientes'}), 400
        
        # Verificar se o anúncio já está destacado
        existing_highlight = HighlightedAd.query.filter_by(
            user_id=user_id,
            ad_id=ad_id,
            ad_type=ad_type,
            is_active=True
        ).first()
        
        if existing_highlight and not existing_highlight.is_expired():
            return jsonify({'error': 'Anúncio já está destacado'}), 400
        
        # Gastar moeda
        if not user_coins.spend_coins(1, coin_type):
            return jsonify({'error': 'Erro ao gastar moeda'}), 400
        
        # Criar destaque (30 dias de duração)
        expires_at = datetime.utcnow() + timedelta(days=30)
        highlighted_ad = HighlightedAd(
            user_id=user_id,
            ad_id=ad_id,
            ad_type=ad_type,
            coin_type=coin_type,
            expires_at=expires_at
        )
        
        db.session.add(highlighted_ad)
        db.session.commit()
        
        return jsonify({
            'message': 'Anúncio destacado com sucesso',
            'highlightedAd': highlighted_ad.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Erro interno do servidor'}), 500

@vip_bp.route('/remove-highlight', methods=['POST'])
@jwt_required()
def remove_highlight():
    """Remover destaque de um anúncio"""
    try:
        user_id = convert_user_id(get_jwt_identity())
        data = request.get_json()
        
        ad_id = data.get('adId')
        ad_type = data.get('adType')
        
        if not ad_id or not ad_type:
            return jsonify({'error': 'ID do anúncio e tipo são obrigatórios'}), 400
        
        # Buscar destaque ativo
        highlighted_ad = HighlightedAd.query.filter_by(
            user_id=user_id,
            ad_id=ad_id,
            ad_type=ad_type,
            is_active=True
        ).first()
        
        if not highlighted_ad:
            return jsonify({'error': 'Destaque não encontrado'}), 404
        
        # Desativar destaque
        highlighted_ad.is_active = False
        db.session.commit()
        
        return jsonify({'message': 'Destaque removido com sucesso'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Erro interno do servidor'}), 500

@vip_bp.route('/purchase-coins', methods=['POST'])
@jwt_required()
def purchase_coins():
    """Comprar moedas"""
    try:
        user_id = convert_user_id(get_jwt_identity())
        data = request.get_json()
        
        # Aceitar tanto quantity quanto amount/description
        quantity = data.get('quantity', 1)
        amount = data.get('amount')
        description = data.get('description', '')
        
        # Se amount foi fornecido, calcular quantity baseado no preço
        if amount and not quantity:
            if amount >= 74.50:  # 5 moedas
                quantity = 5
            elif amount >= 53.70:  # 3 moedas
                quantity = 3
            else:  # 1 moeda
                quantity = 1
        
        if not quantity or quantity < 1:
            return jsonify({'error': 'Quantidade inválida'}), 400
        
        # Calcular preço baseado na quantidade
        if quantity >= 5:
            price_per_coin = 14.90
        elif quantity in [3, 4]:
            price_per_coin = 17.90
        else:
            price_per_coin = 19.90
        
        total_amount = quantity * price_per_coin
        
        # Buscar ou criar moedas do usuário
        user_coins = UserCoins.query.filter_by(user_id=user_id).first()
        if not user_coins:
            user_coins = UserCoins(user_id=user_id)
            db.session.add(user_coins)
        
        # Verificar se Stripe está disponível
        if not STRIPE_AVAILABLE:
            return jsonify({'error': 'Stripe não configurado'}), 500
        
        # Criar Payment Intent no Stripe
        try:
            intent = stripe.PaymentIntent.create(
                amount=int(total_amount * 100),  # Stripe usa centavos
                currency='brl',
                metadata={
                    'user_id': user_id,
                    'type': 'coins_purchase',
                    'quantity': quantity,
                    'price_per_coin': price_per_coin
                }
            )
        except Exception as stripe_error:
            print(f"Erro ao criar Payment Intent: {stripe_error}")
            return jsonify({'error': f'Erro ao criar Payment Intent: {str(stripe_error)}'}), 500
        
        # Criar transação pendente
        transaction = Transaction(
            user_id=user_id,
            stripe_payment_intent_id=intent.id,
            type='coins_purchase',
            amount=total_amount,
            status='pending',
            coins_added=0
        )
        
        db.session.add(transaction)
        db.session.commit()
        
        return jsonify({
            'clientSecret': intent.client_secret,
            'transactionId': transaction.id,
            'amount': total_amount,
            'quantity': quantity
        }), 200
        
    except Exception as e:
        db.session.rollback()
        print(f"Erro na rota purchase-coins: {e}")
        return jsonify({'error': f'Erro interno do servidor: {str(e)}'}), 500

@vip_bp.route('/subscribe-vip', methods=['POST'])
@jwt_required()
def subscribe_vip():
    """Assinar plano VIP (Mock para testes)"""
    try:
        user_id = convert_user_id(get_jwt_identity())
        
        # Buscar plano VIP
        vip_plan = VIPPlan.query.filter_by(is_active=True).first()
        if not vip_plan:
            vip_price = 69.90
            vip_coins = 5
        else:
            vip_price = float(vip_plan.price)
            vip_coins = vip_plan.coins_included
        
        # Criar Payment Intent no Stripe
        intent = stripe.PaymentIntent.create(
            amount=int(vip_price * 100),  # Stripe usa centavos
            currency='brl',
            metadata={
                'user_id': user_id,
                'type': 'vip_subscription',
                'plan_id': vip_plan.id if vip_plan else 1
            }
        )
        
        # Criar transação pendente
        transaction = Transaction(
            user_id=user_id,
            stripe_payment_intent_id=intent.id,
            type='vip_subscription',
            amount=vip_price,
            status='pending',
            vip_activated=False
        )
        
        db.session.add(transaction)
        db.session.commit()
        
        return jsonify({
            'clientSecret': intent.client_secret,
            'transactionId': transaction.id,
            'amount': vip_price
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Erro interno do servidor'}), 500

@vip_bp.route('/webhook', methods=['POST'])
def stripe_webhook():
    """Webhook do Stripe para processar pagamentos"""
    try:
        payload = request.get_data()
        sig_header = request.headers.get('Stripe-Signature')
        
        # Para testes, não verificar assinatura
        # Em produção, configure o webhook secret
        try:
            event = stripe.Webhook.construct_event(
                payload, sig_header, 'whsec_test_...'  # Configure seu webhook secret
            )
        except ValueError:
            return jsonify({'error': 'Invalid payload'}), 400
        except stripe.error.SignatureVerificationError:
            return jsonify({'error': 'Invalid signature'}), 400
        
        # Processar evento
        if event['type'] == 'payment_intent.succeeded':
            payment_intent = event['data']['object']
            process_payment_success(payment_intent)
        elif event['type'] == 'payment_intent.payment_failed':
            payment_intent = event['data']['object']
            process_payment_failure(payment_intent)
        
        return jsonify({'status': 'success'}), 200
        
    except Exception as e:
        return jsonify({'error': 'Erro interno do servidor'}), 500

@vip_bp.route('/process-payment', methods=['POST'])
def process_payment_manual():
    """Processar pagamento manualmente (para testes)"""
    try:
        data = request.get_json()
        payment_intent_id = data.get('payment_intent_id')
        
        if not payment_intent_id:
            return jsonify({'error': 'payment_intent_id é obrigatório'}), 400
        
        # Buscar Payment Intent no Stripe
        payment_intent = stripe.PaymentIntent.retrieve(payment_intent_id)
        
        if payment_intent.status == 'succeeded':
            process_payment_success(payment_intent)
            return jsonify({'status': 'success', 'message': 'Pagamento processado com sucesso'}), 200
        else:
            return jsonify({'error': f'Pagamento não foi bem-sucedido. Status: {payment_intent.status}'}), 400
            
    except Exception as e:
        print(f"Erro ao processar pagamento manual: {e}")
        return jsonify({'error': f'Erro interno do servidor: {str(e)}'}), 500

def process_payment_success(payment_intent):
    """Processar pagamento bem-sucedido"""
    try:
        metadata = payment_intent['metadata']
        user_id = convert_user_id(metadata['user_id'])
        payment_type = metadata['type']
        
        # Buscar transação
        transaction = Transaction.query.filter_by(
            stripe_payment_intent_id=payment_intent['id']
        ).first()
        
        if not transaction:
            return
        
        # Atualizar status da transação
        transaction.status = 'completed'
        
        if payment_type == 'coins_purchase':
            # Adicionar moedas
            quantity = int(metadata['quantity'])
            user_coins = UserCoins.query.filter_by(user_id=user_id).first()
            if not user_coins:
                user_coins = UserCoins(user_id=user_id)
                db.session.add(user_coins)
            
            user_coins.add_coins(quantity, 'purchased')
            transaction.coins_added = quantity
            
        elif payment_type == 'vip_subscription':
            # Ativar VIP
            vip_plan = VIPPlan.query.get(int(metadata['plan_id']))
            if vip_plan:
                # Criar/atualizar assinatura VIP
                vip_subscription = VIPSubscription.query.filter_by(
                    user_id=user_id
                ).first()
                
                if not vip_subscription:
                    vip_subscription = VIPSubscription(
                        user_id=user_id,
                        stripe_subscription_id=payment_intent['id']
                    )
                    db.session.add(vip_subscription)
                
                vip_subscription.status = 'active'
                vip_subscription.current_period_start = datetime.utcnow()
                vip_subscription.current_period_end = datetime.utcnow() + timedelta(days=30)
                
                # Adicionar moedas VIP
                user_coins = UserCoins.query.filter_by(user_id=user_id).first()
                if not user_coins:
                    user_coins = UserCoins(user_id=user_id)
                    db.session.add(user_coins)
                
                user_coins.add_coins(vip_plan.coins_included, 'vip')
                transaction.vip_activated = True
        
        db.session.commit()
        
    except Exception as e:
        db.session.rollback()
        print(f"Erro ao processar pagamento: {e}")

def process_payment_failure(payment_intent):
    """Processar falha no pagamento"""
    try:
        # Buscar transação
        transaction = Transaction.query.filter_by(
            stripe_payment_intent_id=payment_intent['id']
        ).first()
        
        if transaction:
            transaction.status = 'failed'
            db.session.commit()
            
    except Exception as e:
        db.session.rollback()
        print(f"Erro ao processar falha no pagamento: {e}")
