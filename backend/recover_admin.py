import mysql.connector
from werkzeug.security import generate_password_hash
import os
from dotenv import load_dotenv

load_dotenv()

def get_db_connection():
    return mysql.connector.connect(
        host=os.getenv('DB_HOST', 'localhost'),
        user=os.getenv('DB_USER', 'root'),
        password=os.getenv('DB_PASSWORD', '12345'),
        database=os.getenv('DB_NAME', 'ecommerce_db')
    )

def recover_admin():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    # buffers
    try:
        cursor.execute("SELECT id, username, email FROM users WHERE is_admin = 1")
        admins = cursor.fetchall()
        
        if not admins:
            print("No admin user found.")
            # Create one?
            print("Creating default admin...")
            hashed = generate_password_hash("admin123")
            cursor.execute("INSERT INTO users (username, email, password_hash, is_admin) VALUES (%s, %s, %s, %s)",
                           ("admin", "admin@nexus.com", hashed, 1))
            conn.commit()
            print("Created Admin: admin@nexus.com / admin123")
        else:
            print(f"Found {len(admins)} admin(s):")
            for admin in admins:
                print(f" - Email: {admin['email']} (Username: {admin['username']})")
                
            # Reset password for the first admin found to ensure access
            admin = admins[0]
            new_pass = "admin123"
            hashed = generate_password_hash(new_pass)
            cursor.execute("UPDATE users SET password_hash = %s WHERE id = %s", (hashed, admin['id']))
            conn.commit()
            print(f"\n[ACTION] Password for {admin['email']} has been RESET to: {new_pass}")
            
    except Exception as e:
        print(f"Error: {e}")
    finally:
        cursor.close()
        conn.close()

if __name__ == "__main__":
    recover_admin()
