import mysql.connector
from db import get_db_connection
import seed_products

def clean_and_seed():
    conn = get_db_connection()
    if not conn:
        print("Failed to connect to database")
        return

    cursor = conn.cursor()
    
    try:
        print("Cleaning up old products...")
        # First delete order items to avoid foreign key constraints
        cursor.execute("DELETE FROM order_items")
        cursor.execute("DELETE FROM products")
        conn.commit()
        print("All existing products deleted.")
        
    except Exception as e:
        print(f"Error cleaning database: {e}")
        conn.rollback()
        return
    finally:
        cursor.close()
        conn.close()
        
    print("Starting fresh seed...")
    seed_products.seed_products()

if __name__ == "__main__":
    clean_and_seed()
