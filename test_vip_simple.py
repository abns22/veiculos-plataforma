from flask import Flask, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = 'mysql+pymysql://root:12031994%40lF@127.0.0.1:3306/veiculos'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)
CORS(app)

# Importar models após inicializar db
from models_vip import VIPPlan

@app.route('/')
def index():
    return jsonify({"message": "Servidor de teste funcionando!"})

@app.route('/api/vip/plan', methods=['GET'])
def get_vip_plan():
    try:
        with app.app_context():
            vip_plan = VIPPlan.query.filter_by(is_active=True).first()
            if not vip_plan:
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
        print(f"Erro: {e}")
        return jsonify({'error': f'Erro interno: {str(e)}'}), 500

if __name__ == '__main__':
    print("🚀 Iniciando servidor de teste...")
    app.run(debug=True, port=5001)