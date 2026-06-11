import mysql.connector
from db import get_db_connection

def seed_products():
    conn = get_db_connection()
    if not conn:
        print("Failed to connect to database")
        return

    cursor = conn.cursor()

    products = [
        # Fashion
        ("Men's Casual Shirt", 29.99, "Comfortable cotton shirt for everyday wear", "Fashion", "M", "https://rukminim1.flixcart.com/image/612/612/xif0q/shirt/i/i/s/-original-imaghg9cwjccgqxr.jpeg?q=70"),
        ("Women's Summer Dress", 45.50, "Lightweight floral dress perfect for summer", "Fashion", "S", "https://rukminim1.flixcart.com/image/612/612/xif0q/dress/a/x/z/l-na-awd-19-yellow-aaoui-original-imagz88repnxpue6.jpeg?q=70"),
        ("Running Shoes", 60.00, "High-performance running shoes", "Fashion", "9", "https://rukminim1.flixcart.com/image/612/612/xif0q/shoe/1/8/p/-original-imagn985x9jdyu7a.jpeg?q=70"),
        
        # Mobiles
        ("Smartphone X", 699.00, "Latest model with high-res camera", "Mobiles", "128GB", "https://rukminim1.flixcart.com/image/312/312/xif0q/mobile/l/8/d/-original-imagqadpnygfnn2v.jpeg?q=70"),
        ("Budget Phone Y", 199.99, "Affordable smartphone with great battery", "Mobiles", "64GB", "https://rukminim1.flixcart.com/image/312/312/xif0q/mobile/2/m/o/edge-40-pay40030in-motorola-original-imagp688funkq2z5.jpeg?q=70"),

        # Electronics
        ("Bluetooth Headphones", 89.99, "Noise-cancelling over-ear headphones", "Electronics", "", "https://rukminim1.flixcart.com/image/612/612/xif0q/headphone/p/r/z/enco-buds-2-oppo-original-imagh9frfp7gxrhk.jpeg?q=70"),
        ("Smart Watch", 120.00, "Track your fitness and notifications", "Electronics", "Standard", "https://rukminim1.flixcart.com/image/612/612/xif0q/smartwatch/j/x/a/-original-imagnktfy6yzx74f.jpeg?q=70"),
        
        # Home
        ("Table Lamp", 35.00, "Modern LED table lamp", "Home", "", "https://rukminim1.flixcart.com/image/612/612/kzemkcw0/table-lamp/u/m/p/study-lamp-adjustable-neck-table-lamp-with-on-off-switch-bulb-original-imagbf6dghgh3g2h.jpeg?q=70"),
        ("Cotton Bedhseet", 25.00, "Soft king size bedsheet", "Home", "King", "https://rukminim1.flixcart.com/image/612/612/xif0q/bedsheet/t/w/a/flat-1-dno-99-1-amro-home-furnishing-original-imagj683gzgtsheg.jpeg?q=70"),

        # Appliances
        ("Coffee Maker", 55.00, "Brew the perfect cup every morning", "Appliances", "", "https://rukminim1.flixcart.com/image/612/612/xif0q/coffee-maker/e/z/x/-original-imagqf3z5z5f6y4g.jpeg?q=70"),
        ("Blender", 40.00, "High-speed blender for smoothies", "Appliances", "", "https://rukminim1.flixcart.com/image/612/612/kybvo280/mixer-grinder-juicer/z/t/l/41020-kent-original-imagah6j63zgdj4q.jpeg?q=70"),

        # Beauty
        ("Face Serum", 15.99, "Vitamin C serum for glowing skin", "Beauty", "30ml", "https://rukminim1.flixcart.com/image/612/612/xif0q/face-wash/g/e/w/-original-imagr766z9g47z3g.jpeg?q=70"),
        ("Lipstick Set", 22.50, "Matte finish lipstick pack", "Beauty", "", "https://rukminim1.flixcart.com/image/612/612/xif0q/lipstick/l/u/t/3-6-non-transfer-waterproof-longstay-matte-lipstick-combo-pack-original-imaggsj9yzhf8r8z.jpeg?q=70"),

        # Toys
        ("Lego Set", 30.00, "Creative building blocks for kids", "Toys", "", "https://rukminim1.flixcart.com/image/612/612/xif0q/block-construction/s/x/m/city-police-station-building-blocks-for-kids-best-gift-toys-for-original-imags3y7vj5z5v5z.jpeg?q=70"),
        ("Remote Car", 25.00, "High speed RC car", "Toys", "", "https://rukminim1.flixcart.com/image/612/612/kvywbrk0/remote-control-toy/m/4/1/mist-spray-racing-car-rechargeable-remote-control-car-smoke-original-imag8qz2hyd6k8r7.jpeg?q=70"),

        # Grocery
        ("Almonds 500g", 12.00, "Premium quality almonds", "Grocery", "500g", "https://rukminim1.flixcart.com/image/612/612/xif0q/nut-dry-fruit/5/y/z/-original-imaghx9g3y3r3g3g.jpeg?q=70"),
        ("Organic Tea", 8.50, "Green tea leaves", "Grocery", "250g", "https://rukminim1.flixcart.com/image/612/612/xif0q/tea/y/y/z/-original-imagr766z9g47z3g.jpeg?q=70"),

        # Furniture
        ("Office Chair", 120.00, "Ergonomic office chair with lumbar support", "Furniture", "", "https://rukminim1.flixcart.com/image/612/612/xif0q/office-study-chair/i/i/b/1-black-umbrella-polyester-ad-1111-da-urban-original-imagy7g6k8r7vj5z.jpeg?q=70"),
        ("Wooden Bookshelf", 85.00, "Solid wood bookshelf for your library", "Furniture", "", "https://rukminim1.flixcart.com/image/612/612/xif0q/book-shelf/j/j/d/-original-imagqadpnygfnn2v.jpeg?q=70"),
    ]

    try:
        # Check if products already exist to avoid duplicates
        for product in products:
            cursor.execute("SELECT id FROM products WHERE name = %s", (product[0],))
            if not cursor.fetchone():
                cursor.execute(
                    "INSERT INTO products (name, price, description, category, size, image_url) VALUES (%s, %s, %s, %s, %s, %s)",
                    product
                )
                print(f"Added: {product[0]}")
            else:
                print(f"Skipped (Exists): {product[0]}")
        
        conn.commit()
        print("Seeding completed successfully!")

    except Exception as e:
        print(f"Error seeding data: {e}")
        conn.rollback()

    finally:
        cursor.close()
        conn.close()

if __name__ == "__main__":
    seed_products()
