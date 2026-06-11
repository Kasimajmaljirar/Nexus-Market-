import mysql.connector
from db import get_db_connection
import sys

def delete_user(email):
    conn = get_db_connection()
    if not conn:
        print("Failed to connect to database")
        return

    cursor = conn.cursor()
    
    try:
        # Check if user exists first to confirm
        cursor.execute("SELECT * FROM users WHERE email = %s", (email,))
        user = cursor.fetchone()
        
        if user:
            cursor.execute("DELETE FROM users WHERE email = %s", (email,))
            conn.commit()
            print(f"User with email '{email}' deleted successfully.")
        else:
            print(f"No user found with email '{email}'.")
            
    except Exception as e:
        print(f"Error: {e}")
        conn.rollback()
    finally:
        cursor.close()
        conn.close()

if __name__ == "__main__":
    if len(sys.argv) != 2:
        print("Usage: python delete_user.py <email>")
        print("Example: python delete_user.py user@example.com")
    else:
        delete_user(sys.argv[1])
