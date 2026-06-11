import mysql.connector
import os
from dotenv import load_dotenv

load_dotenv()

def update_schema():
    try:
        conn = mysql.connector.connect(
            host='localhost',
            user=os.getenv('DB_USER', 'root'),
            password=os.getenv('DB_PASSWORD', 'root'),
            database=os.getenv('DB_NAME', 'ecommerce_db')
        )
        cursor = conn.cursor()

        # List of columns to add
        columns = [
            ("first_name", "VARCHAR(50)"),
            ("last_name", "VARCHAR(50)"),
            ("phone", "VARCHAR(20)"),
            ("address", "VARCHAR(255)"),
            ("city", "VARCHAR(50)"),
            ("zip", "VARCHAR(20)")
        ]

        for col_name, col_type in columns:
            try:
                cursor.execute(f"ALTER TABLE users ADD COLUMN {col_name} {col_type}")
                print(f"Added column {col_name}")
            except mysql.connector.Error as err:
                if err.errno == 1060: # Duplicate column name
                    print(f"Column {col_name} already exists")
                else:
                    print(f"Error adding {col_name}: {err}")

        conn.commit()
        cursor.close()
        conn.close()
        print("Schema update complete.")

    except Exception as e:
        print(f"Connection failed: {e}")

if __name__ == "__main__":
    update_schema()
