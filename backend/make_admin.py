"""
Script to make a user an admin
Usage: python make_admin.py <email>
Example: python make_admin.py admin@example.com
"""
import sys
from db import get_db_connection

def make_admin(email):
    conn = get_db_connection()
    if not conn:
        print("❌ Database connection failed")
        return False
    
    cursor = conn.cursor(dictionary=True)
    try:
        # Check if user exists
        cursor.execute("SELECT id, username, email, is_admin FROM users WHERE email = %s", (email,))
        user = cursor.fetchone()
        
        if not user:
            print(f"❌ User with email '{email}' not found")
            return False
        
        if user['is_admin']:
            print(f"✅ User '{user['username']}' ({email}) is already an admin!")
            return True
        
        # Make user admin
        cursor.execute("UPDATE users SET is_admin = 1 WHERE email = %s", (email,))
        conn.commit()
        
        print(f"✅ Successfully made '{user['username']}' ({email}) an admin!")
        print(f"   User ID: {user['id']}")
        return True
        
    except Exception as e:
        print(f"❌ Error: {e}")
        return False
    finally:
        if conn and conn.is_connected():
            cursor.close()
            conn.close()

if __name__ == "__main__":
    if len(sys.argv) != 2:
        print("Usage: python make_admin.py <email>")
        print("Example: python make_admin.py admin@example.com")
        sys.exit(1)
    
    email = sys.argv[1]
    make_admin(email)
