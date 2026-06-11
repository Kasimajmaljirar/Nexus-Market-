"""
Script to list all users in the database
"""
from db import get_db_connection

def list_users():
    conn = get_db_connection()
    if not conn:
        print("❌ Database connection failed")
        return
    
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("SELECT id, username, email, is_admin, created_at FROM users ORDER BY id")
        users = cursor.fetchall()
        
        if not users:
            print("📭 No users found in the database")
            return
        
        print(f"\n{'='*80}")
        print(f"{'ID':<5} {'Username':<20} {'Email':<30} {'Admin':<8} {'Created'}")
        print(f"{'='*80}")
        
        for user in users:
            admin_status = "✅ YES" if user['is_admin'] else "❌ NO"
            created = user['created_at'].strftime('%Y-%m-%d') if user['created_at'] else 'N/A'
            print(f"{user['id']:<5} {user['username']:<20} {user['email']:<30} {admin_status:<8} {created}")
        
        print(f"{'='*80}")
        print(f"\nTotal users: {len(users)}")
        print(f"Admin users: {sum(1 for u in users if u['is_admin'])}")
        print(f"Regular users: {sum(1 for u in users if not u['is_admin'])}\n")
        
    except Exception as e:
        print(f"❌ Error: {e}")
    finally:
        if conn and conn.is_connected():
            cursor.close()
            conn.close()

if __name__ == "__main__":
    list_users()
