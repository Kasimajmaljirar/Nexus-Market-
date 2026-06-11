"""
Script to create a new admin user
Usage: python create_admin.py
"""
from db import get_db_connection
from werkzeug.security import generate_password_hash

def create_admin():
    print("\n🔐 Create New Admin User\n")
    
    username = input("Enter username: ").strip()
    email = input("Enter email: ").strip()
    password = input("Enter password: ").strip()
    
    if not username or not email or not password:
        print("❌ All fields are required!")
        return False
    
    conn = get_db_connection()
    if not conn:
        print("❌ Database connection failed")
        return False
    
    cursor = conn.cursor()
    try:
        # Check if email already exists
        cursor.execute("SELECT email FROM users WHERE email = %s", (email,))
        if cursor.fetchone():
            print(f"❌ User with email '{email}' already exists!")
            return False
        
        # Create admin user
        hashed_password = generate_password_hash(password)
        cursor.execute(
            "INSERT INTO users (username, email, password_hash, is_admin) VALUES (%s, %s, %s, 1)",
            (username, email, hashed_password)
        )
        conn.commit()
        
        user_id = cursor.lastrowid
        print(f"\n✅ Admin user created successfully!")
        print(f"   User ID: {user_id}")
        print(f"   Username: {username}")
        print(f"   Email: {email}")
        print(f"   Admin: YES")
        print(f"\n🔑 You can now login with:")
        print(f"   Email: {email}")
        print(f"   Password: {password}\n")
        
        return True
        
    except Exception as e:
        print(f"❌ Error: {e}")
        return False
    finally:
        if conn and conn.is_connected():
            cursor.close()
            conn.close()

if __name__ == "__main__":
    create_admin()
