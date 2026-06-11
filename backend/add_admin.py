import mysql.connector
from db import get_db_connection
from werkzeug.security import generate_password_hash
import sys

def add_admin(username, email, password):
    conn = get_db_connection()
    if not conn:
        print("Failed to connect to database")
        return

    cursor = conn.cursor()
    
    try:
        # Check if user exists
        cursor.execute("SELECT * FROM users WHERE email = %s", (email,))
        existing_user = cursor.fetchone()
        
        hashed_password = generate_password_hash(password)
        
        if existing_user:
            print(f"User with email {email} already exists. Updating to Admin...")
            cursor.execute("UPDATE users SET is_admin = 1, password_hash = %s, username = %s WHERE email = %s", 
                           (hashed_password, username, email))
        else:
            print(f"Creating new Admin user: {username} ({email})")
            cursor.execute("INSERT INTO users (username, email, password_hash, is_admin) VALUES (%s, %s, %s, 1)",
                           (username, email, hashed_password))
        
        conn.commit()
        print("Admin user configured successfully!")
        
    except Exception as e:
        print(f"Error: {e}")
        conn.rollback()
    finally:
        cursor.close()
        conn.close()

if __name__ == "__main__":
    if len(sys.argv) != 4:
        print("Usage: python add_admin.py <username> <email> <password>")
        print("Example: python add_admin.py AdminUser admin@nexus.com secret123")
    else:
        add_admin(sys.argv[1], sys.argv[2], sys.argv[3])
