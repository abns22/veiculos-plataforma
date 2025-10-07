from flask import Flask, jsonify, request
from flask_cors import CORS

app = Flask(__name__)
CORS(app, origins=["http://localhost:3000"], supports_credentials=True)

@app.route("/")
def index():
    return jsonify({"message": "Servidor funcionando!"})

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

@app.route("/api/vip/purchase-coins", methods=["POST", "OPTIONS"])
def purchase_coins():
    if request.method == "OPTIONS":
        response = jsonify({"message": "OK"})
        response.headers.add('Access-Control-Allow-Origin', 'http://localhost:3000')
        response.headers.add('Access-Control-Allow-Headers', 'Content-Type')
        response.headers.add('Access-Control-Allow-Methods', 'POST, OPTIONS')
        return response, 200
    
    data = request.get_json()
    amount = data.get("amount", 0)
    
    response = jsonify({
        "success": True,
        "client_secret": "pi_test_123456789",
        "message": "Payment Intent criado! (Modo teste)"
    })
    response.headers.add('Access-Control-Allow-Origin', 'http://localhost:3000')
    return response

@app.route("/api/vip/subscribe-vip", methods=["POST", "OPTIONS"])
def subscribe_vip():
    if request.method == "OPTIONS":
        response = jsonify({"message": "OK"})
        response.headers.add('Access-Control-Allow-Origin', 'http://localhost:3000')
        response.headers.add('Access-Control-Allow-Headers', 'Content-Type')
        response.headers.add('Access-Control-Allow-Methods', 'POST, OPTIONS')
        return response, 200
    
    data = request.get_json()
    
    response = jsonify({
        "success": True,
        "client_secret": "pi_test_123456789",
        "message": "VIP Subscription criado! (Modo teste)"
    })
    response.headers.add('Access-Control-Allow-Origin', 'http://localhost:3000')
    return response

if __name__ == "__main__":
    print("🚀 Iniciando servidor...")
    app.run(debug=True, port=5000)