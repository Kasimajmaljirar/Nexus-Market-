import mysql.connector
import os
from dotenv import load_dotenv

load_dotenv()

def init_db():
    print("Attempting to connect to MySQL to initialize database...")
    try:
        # Connect to MySQL server
        conn = mysql.connector.connect(
            host=os.getenv("DB_HOST", "localhost"),
            user=os.getenv("DB_USER", "root"),
            password=os.getenv("DB_PASSWORD", "12345")
        )
        
        if conn.is_connected():
            print("Successfully connected to MySQL Server.")
            cursor = conn.cursor()
            
            # Read schema
            try:
                with open('schema.sql', 'r') as f:
                    sql_script = f.read()
            except FileNotFoundError:
                print("Error: schema.sql validation failed. Make sure you are in the backend directory.")
                return

            # Execute statements
            statements = sql_script.split(';')
            for statement in statements:
                if statement.strip():
                    try:
                        cursor.execute(statement)
                        # Consume any output
                        while cursor.nextset(): 
                            pass 
                    except mysql.connector.Error as err:
                        print(f"Warning/Error executing statement: {err}\nQuery: {statement[:50]}...")
            
            conn.commit()
            print("\nSUCCESS: Database 'ecommerce_db' created and seeded with products!")
            cursor.close()
            conn.close()
            
    except mysql.connector.Error as e:
        if e.errno == 1045:
             print("\n[CRITICAL ERROR] Access Denied!")
             print("The password in your .env file is incorrect.")
             print("1. Open 'backend/.env'")
             print("2. Change DB_PASSWORD to your actual MySQL root password.")
             print("3. Run this script again: python init_db.py")
        else:
            print(f"\nError: {e}")

if __name__ == "__main__":
    init_db()
