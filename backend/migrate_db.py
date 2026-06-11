import mysql.connector
import os
from dotenv import load_dotenv

load_dotenv()

def migrate():
    print("Starting database migration...")
    try:
        conn = mysql.connector.connect(
            host='localhost',
            user=os.getenv('DB_USER', 'root'),
            password=os.getenv('DB_PASSWORD', 'root'),
            database=os.getenv('DB_NAME', 'ecommerce_db')
        )
        cursor = conn.cursor()

        # 1. Update Users Table (Profile Info)
        user_cols = {
            "first_name": "VARCHAR(50)",
            "last_name": "VARCHAR(50)",
            "phone": "VARCHAR(20)",
            "address": "VARCHAR(255)",
            "city": "VARCHAR(50)",
            "zip": "VARCHAR(20)",
            "is_admin": "BOOLEAN DEFAULT FALSE"
        }
        
        cursor.execute("SHOW COLUMNS FROM users")
        existing_user_cols = [row[0] for row in cursor.fetchall()]
        
        for col, dtype in user_cols.items():
            if col not in existing_user_cols:
                try:
                    cursor.execute(f"ALTER TABLE users ADD COLUMN {col} {dtype}")
                    print(f"Added column '{col}' to users table.")
                except Exception as e:
                    print(f"Error adding {col} to users: {e}")

        # 2. Update Orders Table (Shipping Address)
        order_cols = {
            "shipping_address": "TEXT"
        }
        
        cursor.execute("SHOW COLUMNS FROM orders")
        existing_order_cols = [row[0] for row in cursor.fetchall()]

        for col, dtype in order_cols.items():
            if col not in existing_order_cols:
                try:
                    cursor.execute(f"ALTER TABLE orders ADD COLUMN {col} {dtype}")
                    print(f"Added column '{col}' to orders table.")
                except Exception as e:
                    print(f"Error adding {col} to orders: {e}")

        conn.commit()
        print("Migration completed successfully.")
        
    except mysql.connector.Error as err:
        print(f"Database Error: {err}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

if __name__ == "__main__":
    migrate()
