from flask import Flask, jsonify, request
from flask_cors import CORS
from db import get_db_connection
from werkzeug.security import generate_password_hash, check_password_hash
import razorpay
import os
import time
from dotenv import load_dotenv
import google.generativeai as genai

load_dotenv()

app = Flask(__name__)
CORS(app)

@app.route('/api/create-razorpay-order', methods=['POST'])
def create_razorpay_order():
    data = request.get_json()
    amount = data.get('amount')
    try:
        # Initialise Razorpay Client
        # NOTE: Provide your real test/live RAZORPAY API Keys here or via Env variables
        razorpay_client = razorpay.Client(
            auth=(os.environ.get("RAZORPAY_KEY_ID", "rzp_test_SeBGBEQj8m4509"), 
                  os.environ.get("RAZORPAY_KEY_SECRET", "YcyL00JpXvXR20cXke17vkgn"))
        )
        order = razorpay_client.order.create({
            "amount": int(float(amount) * 100), 
            "currency": "INR",
            "receipt": "receipt_" + str(int(time.time())),
            "payment_capture": 1
        })
        return jsonify(order), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

def send_sms(to_number, body):
    """
    Simulates sending an SMS. 
    To use Twilio:
    1. pip install twilio
    2. Set TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN env vars
    """
    print(f"\n[SMS GATEWAY] Sending to {to_number}: {body}\n")
    
    try:
        from twilio.rest import Client
        import os
        account_sid = os.environ.get('TWILIO_ACCOUNT_SID')
        auth_token = os.environ.get('TWILIO_AUTH_TOKEN')
        from_number = os.environ.get('TWILIO_PHONE_NUMBER')
        
        if account_sid and auth_token and from_number:
            try:
                client = Client(account_sid, auth_token)
                message = client.messages.create(
                    body=body,
                    from_=from_number,
                    to=to_number
                )
                print(f"SMS sent successfully! SID: {message.sid}")
                return True
            except Exception as e:
                print(f"[SMS ERROR] Failed to send real SMS: {str(e)}")
                return False
        else:
            print("[SMS] Twilio credentials (SID, Token, From) not configured - SMS simulation only")
            return False
    except ImportError:
        print("[SMS] Twilio not installed - SMS simulation only")
        return False

@app.route('/')
def home():
    return "Backend is running! Access /api/products to get data."

@app.route('/api/products', methods=['GET'])
def get_products():
    conn = get_db_connection()
    if not conn:
        return jsonify({"error": "Database connection failed"}), 500
    
    category = request.args.get('category')
    search = request.args.get('search')
    
    query = "SELECT * FROM products WHERE 1=1"
    params = []
    
    if category and category != 'All':
        query += " AND category = %s"
        params.append(category)
        
    if search:
        query += " AND (name LIKE %s OR description LIKE %s)"
        search_term = f"%{search}%"
        params.extend([search_term, search_term])
        
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute(query, tuple(params))
        products = cursor.fetchall()
        return jsonify(products)
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        if conn and conn.is_connected():
            cursor.close()
            conn.close()

@app.route('/api/products/<int:id>', methods=['GET'])
def get_product(id):
    conn = get_db_connection()
    if not conn:
        return jsonify({"error": "Database connection failed"}), 500
    
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("SELECT * FROM products WHERE id = %s", (id,))
        product = cursor.fetchone()
        if product:
            return jsonify(product)
        return jsonify({"error": "Product not found"}), 404
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        if conn and conn.is_connected():
            cursor.close()
            conn.close()

@app.route('/api/register', methods=['POST'])
def register():
    data = request.get_json()
    username = data.get('username')
    email = data.get('email')
    password = data.get('password')

    if not username or not email or not password:
        return jsonify({"error": "Missing required fields"}), 400

    conn = get_db_connection()
    if not conn:
        return jsonify({"error": "Database connection failed"}), 500

    cursor = conn.cursor()
    try:
        hashed_password = generate_password_hash(password)
        cursor.execute("INSERT INTO users (username, email, password_hash) VALUES (%s, %s, %s)",
                       (username, email, hashed_password))
        conn.commit()
        return jsonify({"message": "User registered successfully"}), 201
    except Exception as e:
        return jsonify({"error": "User already exists or database error"}), 400
    finally:
        if conn and conn.is_connected():
            cursor.close()
            conn.close()

@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')

    conn = get_db_connection()
    if not conn:
        return jsonify({"error": "Database connection failed"}), 500
    
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("SELECT * FROM users WHERE email = %s", (email,))
        user = cursor.fetchone()
        
        if user and check_password_hash(user['password_hash'], password):
            return jsonify({
                "message": "Login successful",
                "user": {
                    "id": user['id'],
                    "username": user['username'],
                    "email": user['email'],
                    "is_admin": bool(user['is_admin'])
                }
            }), 200
        else:
            return jsonify({"error": "Invalid email or password"}), 401
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        if conn and conn.is_connected():
            cursor.close()
            conn.close()
@app.route('/api/users/<int:user_id>', methods=['GET'])
def get_user_profile(user_id):
    conn = get_db_connection()
    if not conn:
        return jsonify({"error": "Database connection failed"}), 500
    
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("SELECT id, username, email, first_name, last_name, phone, address, city, zip, is_admin FROM users WHERE id = %s", (user_id,))
        user_data = cursor.fetchone()
        if user_data:
            return jsonify(user_data)
        return jsonify({"error": "User not found"}), 404
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        if conn and conn.is_connected():
            cursor.close()
            conn.close()

@app.route('/api/users/<int:user_id>', methods=['PUT'])
def update_user_profile(user_id):
    data = request.get_json()
    username = data.get('username')
    first_name = data.get('first_name')
    last_name = data.get('last_name')
    phone = data.get('phone')
    address = data.get('address')
    city = data.get('city')
    zip_code = data.get('zip')
    
    conn = get_db_connection()
    if not conn:
        return jsonify({"error": "Database connection failed"}), 500
        
    cursor = conn.cursor()
    try:
        # Construct dynamic update query
        query = "UPDATE users SET "
        params = []
        updates = []
        
        if username is not None:
             updates.append("username = %s")
             params.append(username)
        if first_name is not None:
             updates.append("first_name = %s")
             params.append(first_name)
        if last_name is not None:
             updates.append("last_name = %s")
             params.append(last_name)
        if phone is not None:
             updates.append("phone = %s")
             params.append(phone)
        if address is not None:
             updates.append("address = %s")
             params.append(address)
        if city is not None:
             updates.append("city = %s")
             params.append(city)
        if zip_code is not None:
             updates.append("zip = %s")
             params.append(zip_code)
             
        if not updates:
             return jsonify({"message": "No changes provided"}), 200
             
        query += ", ".join(updates) + " WHERE id = %s"
        params.append(user_id)
        
        cursor.execute(query, tuple(params))
        conn.commit()
        
        # Return updated user info
        return jsonify({"message": "Profile updated successfully"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        if conn and conn.is_connected():
            cursor.close()
            conn.close()
@app.route('/api/orders/<int:order_id>', methods=['DELETE'])
def delete_order(order_id):
    # In a real app, middleware would check for admin token
    # For this demo, we assume the frontend manages visibility, 
    # and we act efficiently.
    conn = get_db_connection()
    if not conn:
        return jsonify({"error": "Database connection failed"}), 500
        
    cursor = conn.cursor()
    try:
        # Manually delete items first to avoid foreign key constraints errors
        # if ON DELETE CASCADE is not set in the DB schema
        cursor.execute("DELETE FROM order_items WHERE order_id = %s", (order_id,))
        
        # Then delete the order
        cursor.execute("DELETE FROM orders WHERE id = %s", (order_id,))
        conn.commit()
        return jsonify({"message": "Order deleted successfully"}), 200
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 500
    finally:
        if conn and conn.is_connected():
            cursor.close()
            conn.close()

import random
import string

@app.route('/api/orders', methods=['POST'])
def create_order():
    data = request.get_json()
    user_id = data.get('user_id')
    cart_items = data.get('items')
    total_amount = data.get('total_amount')
    shipping_address = data.get('shipping_address', '') # NEW

    if not user_id or not cart_items:
        return jsonify({"error": "Missing order data"}), 400
        
    # Generate Tracking ID
    tracking_number = "TRK" + ''.join(random.choices(string.ascii_uppercase + string.digits, k=9))

    conn = get_db_connection()
    if not conn:
        return jsonify({"error": "Database connection failed"}), 500

    cursor = conn.cursor()
    try:
        # Verify user exists and has required profile details
        cursor.execute("SELECT id, phone, address, zip FROM users WHERE id = %s", (user_id,))
        user_row = cursor.fetchone()
        
        if not user_row:
             return jsonify({"error": "User validation failed. Please login again."}), 401
             
        # Validation: Check if Phone, Address, and Zip exist
        # user_row is (id, phone, address, zip)
        if not user_row[1] or not user_row[2] or not user_row[3]: # Phone, Address, Zip
             return jsonify({"error": "Order cannot be processed. Please complete your Profile with Phone, Address, and Pincode."}), 400

        # Create Order
        cursor.execute("INSERT INTO orders (user_id, total_amount, tracking_number, shipping_address) VALUES (%s, %s, %s, %s)", 
                      (user_id, total_amount, tracking_number, shipping_address))
        order_id = cursor.lastrowid

        # Create Order Items
        for item in cart_items:
            cursor.execute("INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (%s, %s, %s, %s)",
                           (order_id, item['id'], item['quantity'], item['price']))
        
        conn.commit()

        # Handle SMS Notification (Simulated)
        payment_method = data.get('payment_method')
        phone = user_row[1] 
        
        if data.get('payment_details') and data.get('payment_details').get('phone'):
             phone = data.get('payment_details').get('phone')

        invoice_msg = ""
        if phone:
            # Construct Invoice-like Message
            item_summary = ", ".join([f"{item['quantity']}x {item['name'][:15]}.." for item in cart_items[:2]])
            if len(cart_items) > 2:
                item_summary += f" & {len(cart_items)-2} more"
            
            invoice_msg = (
                f"Nexus: Order {order_id} Confirmed! Amt: ${total_amount}. "
                f"Items: {item_summary}. "
                f"Track: http://localhost:5173/track/{tracking_number}"
            )
            # Send (Simulated)
            send_sms(phone, invoice_msg)

        # (N8N Automation Removed)

        return jsonify({
            "message": "Order placed successfully", 
            "order_id": order_id,
            "tracking_number": tracking_number,
            "tracking_link": f"http://localhost:5173/track/{tracking_number}",
            "sms_simulated": {
                "phone": phone,
                "text": invoice_msg
            }
        }), 201
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 500
    finally:
        if conn and conn.is_connected():
            cursor.close()
            conn.close()

@app.route('/api/users/<int:user_id>/orders', methods=['GET'])
def get_user_orders(user_id):
    conn = get_db_connection()
    if not conn:
        return jsonify({"error": "Database connection failed"}), 500
    
    cursor = conn.cursor(dictionary=True)
    try:
        # Get Orders
        cursor.execute("SELECT * FROM orders WHERE user_id = %s ORDER BY created_at DESC", (user_id,))
        orders = cursor.fetchall()
        
        # Get items for each order (efficiently would be a join, but this is simple)
        for order in orders:
            cursor.execute("""
                SELECT p.id, oi.quantity, oi.price, p.name, p.image_url 
                FROM order_items oi 
                JOIN products p ON oi.product_id = p.id 
                WHERE oi.order_id = %s
            """, (order['id'],))
            order['items'] = cursor.fetchall()
            
        return jsonify(orders)
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
            cursor.close()
            conn.close()

@app.route('/api/orders/track/<string:tracking_number>', methods=['GET'])
def get_order_by_tracking(tracking_number):
    conn = get_db_connection()
    if not conn:
        return jsonify({"error": "Database connection failed"}), 500
    
    cursor = conn.cursor(dictionary=True)
    try:
        # Get Order
        cursor.execute("SELECT * FROM orders WHERE tracking_number = %s", (tracking_number,))
        order = cursor.fetchone()
        
        if not order:
             return jsonify({"error": "Order not found"}), 404
             
        # Get items
        cursor.execute("""
            SELECT p.id, oi.quantity, oi.price, p.name, p.image_url 
            FROM order_items oi 
            JOIN products p ON oi.product_id = p.id 
            WHERE oi.order_id = %s
        """, (order['id'],))
        order['items'] = cursor.fetchall()
            
        return jsonify(order)
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
            cursor.close()
            conn.close()

@app.route('/api/products', methods=['POST'])
def add_product():
    """Admin endpoint to add a new product"""
    data = request.get_json()
    name = data.get('name')
    price = data.get('price')
    description = data.get('description')
    category = data.get('category')
    size = data.get('size', '')
    image_url = data.get('image_url')
    
    if not name or not price or not category or not image_url:
        return jsonify({"error": "Missing required fields"}), 400
    
    conn = get_db_connection()
    if not conn:
        return jsonify({"error": "Database connection failed"}), 500
    
    cursor = conn.cursor()
    try:
        cursor.execute(
            "INSERT INTO products (name, price, description, category, size, image_url) VALUES (%s, %s, %s, %s, %s, %s)",
            (name, price, description, category, size, image_url)
        )
        conn.commit()
        return jsonify({"message": "Product added successfully", "id": cursor.lastrowid}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        if conn and conn.is_connected():
            cursor.close()
            conn.close()

@app.route('/api/admin/orders', methods=['GET'])
def get_all_orders():
    """Admin endpoint to get all orders from all users"""
    conn = get_db_connection()
    if not conn:
        return jsonify({"error": "Database connection failed"}), 500
    
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("SELECT * FROM orders ORDER BY created_at DESC")
        orders = cursor.fetchall()
        return jsonify(orders)
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        if conn and conn.is_connected():
            cursor.close()
            conn.close()

@app.route('/api/products/<int:product_id>', methods=['PUT'])
def update_product(product_id):
    """Admin endpoint to update a product"""
    data = request.get_json()
    name = data.get('name')
    price = data.get('price')
    description = data.get('description')
    category = data.get('category')
    size = data.get('size')
    image_url = data.get('image_url')
    
    conn = get_db_connection()
    if not conn:
        return jsonify({"error": "Database connection failed"}), 500
    
    cursor = conn.cursor()
    try:
        # Construct dynamic update query
        query = "UPDATE products SET "
        params = []
        updates = []
        
        if name:
             updates.append("name = %s")
             params.append(name)
        if price:
             updates.append("price = %s")
             params.append(price)
        if description:
             updates.append("description = %s")
             params.append(description)
        if category:
             updates.append("category = %s")
             params.append(category)
        if size is not None: # check against None as it can be empty string
             updates.append("size = %s")
             params.append(size)
        if image_url:
             updates.append("image_url = %s")
             params.append(image_url)
             
        if not updates:
             return jsonify({"message": "No changes provided"}), 200
             
        query += ", ".join(updates) + " WHERE id = %s"
        params.append(product_id)
        
        cursor.execute(query, tuple(params))
        conn.commit()
        
        if cursor.rowcount == 0:
            # Check if product exists if no rows affected (maybe values were same)
            # or it really doesn't exist. For now, assume success if no error.
            pass
            
        return jsonify({"message": "Product updated successfully"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        if conn and conn.is_connected():
            cursor.close()
            conn.close()

@app.route('/api/products/<int:product_id>', methods=['DELETE'])
def delete_product(product_id):
    """Admin endpoint to delete a product"""
    conn = get_db_connection()
    if not conn:
        return jsonify({"error": "Database connection failed"}), 500
    
    cursor = conn.cursor()
    try:
        cursor.execute("DELETE FROM products WHERE id = %s", (product_id,))
        conn.commit()
        
        if cursor.rowcount == 0:
            return jsonify({"error": "Product not found"}), 404
            
        return jsonify({"message": "Product deleted successfully"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        if conn and conn.is_connected():
            cursor.close()
            conn.close()


# In-memory storage for reset codes (simulated)
reset_codes = {}

@app.route('/api/forgot-password', methods=['POST'])
def forgot_password():
    data = request.get_json()
    email = data.get('email')
    
    conn = get_db_connection()
    if not conn:
        return jsonify({"error": "Database connection failed"}), 500
        
    cursor = conn.cursor()
    try:
        cursor.execute("SELECT id FROM users WHERE email = %s", (email,))
        user = cursor.fetchone()
        
        if user:
            # Generate 6-digit code
            code = ''.join(random.choices(string.digits, k=6))
            reset_codes[email] = code
            
            # Simulate sending email/SMS
            print(f"[RESET PASSWORD] Code for {email}: {code}")
            
            # In a real app, you would send this via email. 
            # For this demo, we return it in the response so the frontend can autofill/alert it.
            return jsonify({
                "message": "Reset code sent successfully", 
                "simulated_code": code 
            }), 200
        else:
            # Security: Don't reveal if user exists or not, but for this demo maybe we do?
            # Let's be helpful for the demo.
            return jsonify({"error": "Email not found"}), 404
            
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        if conn and conn.is_connected():
            cursor.close()
            conn.close()

@app.route('/api/reset-password', methods=['POST'])
def reset_password():
    data = request.get_json()
    email = data.get('email')
    code = data.get('code')
    new_password = data.get('new_password')
    
    if not email or not code or not new_password:
         return jsonify({"error": "Missing fields"}), 400
         
    # Verify code
    stored_code = reset_codes.get(email)
    if not stored_code or stored_code != code:
        return jsonify({"error": "Invalid or expired reset code"}), 400
        
    conn = get_db_connection()
    if not conn:
        return jsonify({"error": "Database connection failed"}), 500
        
    cursor = conn.cursor()
    try:
        hashed_password = generate_password_hash(new_password)
        cursor.execute("UPDATE users SET password_hash = %s WHERE email = %s", (hashed_password, email))
        conn.commit()
        
        # Clear code
        del reset_codes[email]
        
        return jsonify({"message": "Password reset successfully"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        if conn and conn.is_connected():
            cursor.close()
            conn.close()

@app.route('/api/chat', methods=['POST'])
def chat_proxy():
    data = request.get_json()
    message = data.get('message')
    
    API_KEY = os.environ.get("GEMINI_API_KEY")

    if not API_KEY:
        return jsonify({"output": "Please set the GEMINI_API_KEY environment variable to use the chatbot."}), 500
        
    try:
        genai.configure(api_key=API_KEY)
        
        system_prompt = "You are a helpful customer support bot for an e-commerce website called Nexus. Answer the customer concisely and directly."
        # Initialize Gemini model
        model = genai.GenerativeModel('gemini-flash-latest')
        
        full_message = f"System Instructions: {system_prompt}\n\nUser: {message}"
        response = model.generate_content(full_message)
        
        return jsonify({"output": response.text}), 200
    except Exception as e:
        print(f"[CHAT ERROR] {e}")
        return jsonify({"output": f"AI Error: {str(e)}"}), 500
        
# reloaded finally

if __name__ == '__main__':
    app.run(debug=True, port=5000)


