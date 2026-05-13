from flask import Flask, request, jsonify, send_from_directory
from flask_mysqldb import MySQL
from flask_cors import CORS
import jwt
import bcrypt
import os
from functools import wraps
from flask import g
import datetime

app = Flask(__name__, static_folder='../static', template_folder='../templates')
CORS(app)

# MySQL Configuration from environment variables
app.config['MYSQL_HOST'] = os.environ.get('MYSQL_HOST', 'localhost')
app.config['MYSQL_USER'] = os.environ.get('MYSQL_USER', 'root')
app.config['MYSQL_PASSWORD'] = os.environ.get('MYSQL_PASSWORD', 'rootpassword')
app.config['MYSQL_DB'] = os.environ.get('MYSQL_DB', 'ecommerce')
app.config['MYSQL_CURSORCLASS'] = 'DictCursor'

SECRET_KEY = os.environ.get('SECRET_KEY', 'fashion-factory-secret-key')

mysql = MySQL(app)

# ─── JWT Auth Decorator ────────────────────────────────────────────────────────
def jwt_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get('Authorization')
        if not token:
            return jsonify({'error': 'Token missing'}), 401
        try:
            if token.startswith('Bearer '):
                token = token[7:]
            payload = jwt.decode(token, SECRET_KEY, algorithms=['HS256'])
            g.user_id = payload['user_id']
        except jwt.ExpiredSignatureError:
            return jsonify({'error': 'Token expired'}), 401
        except jwt.InvalidTokenError:
            return jsonify({'error': 'Invalid token'}), 401
        return f(*args, **kwargs)
    return decorated

# ─── Serve Frontend ────────────────────────────────────────────────────────────
@app.route('/')
def index():
    return send_from_directory('../templates', 'index.html')

@app.route('/<path:path>')
def serve_static(path):
    if os.path.exists(os.path.join('../templates', path)):
        return send_from_directory('../templates', path)
    return send_from_directory('../static', path)

# ─── Auth Routes ───────────────────────────────────────────────────────────────
@app.route('/api/register', methods=['POST'])
def register():
    data = request.get_json()
    username = data.get('username')
    email = data.get('email')
    password = data.get('password')

    if not username or not email or not password:
        return jsonify({'error': 'All fields required'}), 400

    hashed_pw = bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode('utf-8')
    cursor = mysql.connection.cursor()
    try:
        cursor.execute(
            'INSERT INTO users (username, email, password) VALUES (%s, %s, %s)',
            (username, email, hashed_pw)
        )
        mysql.connection.commit()
        return jsonify({'message': 'Registered successfully'}), 201
    except Exception as e:
        return jsonify({'error': 'Username or email already exists'}), 409
    finally:
        cursor.close()

@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')

    cursor = mysql.connection.cursor()
    cursor.execute('SELECT * FROM users WHERE email = %s', (email,))
    user = cursor.fetchone()
    cursor.close()

    if not user or not bcrypt.checkpw(password.encode(), user['password'].encode()):
        return jsonify({'error': 'Invalid credentials'}), 401

    token = jwt.encode({
        'user_id': user['id'],
        'username': user['username'],
        'exp': datetime.datetime.utcnow() + datetime.timedelta(hours=24)
    }, SECRET_KEY, algorithm='HS256')

    return jsonify({'token': token, 'username': user['username']}), 200

# ─── Product Routes ────────────────────────────────────────────────────────────
@app.route('/api/products', methods=['GET'])
def get_products():
    category = request.args.get('category')
    sub_category = request.args.get('sub_category')
    cursor = mysql.connection.cursor()
    if category and sub_category:
        cursor.execute('SELECT * FROM products WHERE main_category = %s AND sub_category = %s', (category, sub_category))
    elif category:
        cursor.execute('SELECT * FROM products WHERE main_category = %s', (category,))
    else:
        cursor.execute('SELECT * FROM products')
    products = cursor.fetchall()
    cursor.close()
    return jsonify(products)

@app.route('/api/products/<int:product_id>', methods=['GET'])
def get_product(product_id):
    cursor = mysql.connection.cursor()
    cursor.execute('SELECT * FROM products WHERE id = %s', (product_id,))
    product = cursor.fetchone()
    cursor.close()
    if not product:
        return jsonify({'error': 'Product not found'}), 404
    return jsonify(product)

@app.route('/api/categories', methods=['GET'])
def get_categories():
    cursor = mysql.connection.cursor()
    cursor.execute('SELECT DISTINCT main_category, sub_category FROM products')
    categories = cursor.fetchall()
    cursor.close()
    return jsonify(categories)

# ─── Cart Routes ───────────────────────────────────────────────────────────────
@app.route('/api/cart', methods=['GET'])
@jwt_required
def get_cart():
    cursor = mysql.connection.cursor()
    cursor.execute('''
        SELECT c.id, c.product_id, c.quantity, p.name, p.price, p.image_url, p.main_category
        FROM cart c
        JOIN products p ON c.product_id = p.id
        WHERE c.user_id = %s
    ''', (g.user_id,))
    items = cursor.fetchall()
    cursor.close()
    return jsonify(items)

@app.route('/api/cart', methods=['POST'])
@jwt_required
def add_to_cart():
    data = request.get_json()
    cursor = mysql.connection.cursor()
    cursor.execute('''
        INSERT INTO cart (user_id, product_id, quantity)
        VALUES (%s, %s, %s)
        ON DUPLICATE KEY UPDATE quantity = quantity + %s
    ''', (g.user_id, data['product_id'], data.get('quantity', 1), data.get('quantity', 1)))
    mysql.connection.commit()
    cursor.close()
    return jsonify({'message': 'Item added to cart'}), 201

@app.route('/api/cart/<int:item_id>', methods=['DELETE'])
@jwt_required
def remove_from_cart(item_id):
    cursor = mysql.connection.cursor()
    cursor.execute('DELETE FROM cart WHERE id = %s AND user_id = %s', (item_id, g.user_id))
    mysql.connection.commit()
    cursor.close()
    return jsonify({'message': 'Item removed'})

@app.route('/api/cart/count', methods=['GET'])
@jwt_required
def cart_count():
    cursor = mysql.connection.cursor()
    cursor.execute('SELECT SUM(quantity) as count FROM cart WHERE user_id = %s', (g.user_id,))
    result = cursor.fetchone()
    cursor.close()
    return jsonify({'count': result['count'] or 0})

# ─── Order Routes ──────────────────────────────────────────────────────────────
@app.route('/api/orders', methods=['POST'])
@jwt_required
def place_order():
    data = request.get_json()
    cursor = mysql.connection.cursor()

    # Get cart items
    cursor.execute('''
        SELECT c.product_id, c.quantity, p.price
        FROM cart c JOIN products p ON c.product_id = p.id
        WHERE c.user_id = %s
    ''', (g.user_id,))
    cart_items = cursor.fetchall()

    if not cart_items:
        return jsonify({'error': 'Cart is empty'}), 400

    total = sum(item['price'] * item['quantity'] for item in cart_items)

    cursor.execute(
        'INSERT INTO orders (user_id, total, address, status) VALUES (%s, %s, %s, %s)',
        (g.user_id, total, data.get('address', ''), 'pending')
    )
    order_id = cursor.lastrowid

    for item in cart_items:
        cursor.execute(
            'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (%s, %s, %s, %s)',
            (order_id, item['product_id'], item['quantity'], item['price'])
        )

    cursor.execute('DELETE FROM cart WHERE user_id = %s', (g.user_id,))
    mysql.connection.commit()
    cursor.close()
    return jsonify({'order_id': order_id, 'status': 'Order placed successfully', 'total': float(total)})

@app.route('/api/orders', methods=['GET'])
@jwt_required
def get_orders():
    cursor = mysql.connection.cursor()
    cursor.execute('''
        SELECT o.id, o.total, o.address, o.status, o.created_at
        FROM orders o WHERE o.user_id = %s ORDER BY o.created_at DESC
    ''', (g.user_id,))
    orders = cursor.fetchall()
    cursor.close()
    return jsonify(orders)

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
