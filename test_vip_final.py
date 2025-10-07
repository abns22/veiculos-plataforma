from flask import Flask, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

@app.route('/')
def index():
    return jsonify({"message": "Servidor de teste funcionando!"})

@app.route('/api/vip/plan', methods=['GET'])
def get_vip_plan():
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

if __name__ == '__main__':
    print("🚀 Iniciando servidor de teste final...")
    app.run(debug=True, port=5002)
