from flask import Flask, jsonify, request
from flask_cors import CORS
import stripe

stripe.api_key = "sk_test_51S8W9yBovXXucFcUklSYFGnbzz5uo4af90gUttMaUlraEWrOVhBmoRiQKG8rdihWuaYsMb8MLuqBIJGE9PJiblZZ00Sr5X5ixv"

app = Flask(__name__)
CORS(app)

@app.route("/")
def index():
    return jsonify({"message": "Servidor funcionando!", "stripe": "OK"})

@app.route("/api/vip/plan", methods=["GET"])
def get_vip_plan():
    return jsonify({
        "id": 1,
        "name": "Plano VIP",
        "price": 69.90,
        "coinsIncluded": 5,
        "benefits": ["Selo Premium", "5 moedas por mês", "Suporte prioritário"],
        "isActive": True
    })

@app.route("/api/vip/purchase-coins", methods=["POST"])
def purchase_coins():
    data = request.get_json()
    amount = data.get("amount", 0)
    
    intent = stripe.PaymentIntent.create(
        amount=int(amount * 100),
        currency="brl",
        metadata={"type": "coin_purchase"}
    )
    
    return jsonify({
        "success": True,
        "client_secret": intent.client_secret,
        "message": "Payment Intent criado!"
    })

if __name__ == "__main__":
    print("🚀 Iniciando servidor...")
    app.run(debug=True, port=5000)