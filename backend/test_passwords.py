import mysql.connector

common_passwords = [
    "",           # Empty password
    "root",       # 'root'
    "password",   # 'password'
    # "123456",     # '123456'
    "12345",      # '12345'
    "admin",      # 'admin'
    "mysql",      # 'mysql'
    "rootroot",   # 'rootroot'
    "toor"        # 'toor'
]

def try_connect():
    print("Testing common MySQL passwords for user 'root'...")
    
    for pwd in common_passwords:
        masked_pwd = "(empty)" if pwd == "" else pwd
        print(f"Testing password: '{masked_pwd}' ... ", end="")
        try:
            conn = mysql.connector.connect(
                host="localhost",
                user="root",
                password=pwd
            )
            if conn.is_connected():
                print("SUCCESS!")
                print(f"\nFOUND IT! Your MySQL root password is: '{masked_pwd}'")
                
                # Update .env file automatically
                with open(".env", "w") as f:
                    f.write(f"DB_HOST=localhost\nDB_USER=root\nDB_PASSWORD={pwd}\nDB_NAME=ecommerce_db\n")
                print("Updated 'backend/.env' with the correct password.")
                
                conn.close()
                return True
        except mysql.connector.Error:
            print("Failed.")
            
    print("\nCould not find the correct password from common defaults.")
    print("Please manually edit 'backend/.env' with your MySQL password.")
    return False

if __name__ == "__main__":
    if try_connect():
        # If we found the password, try to init the db immediately
        import init_db
        init_db.init_db()
