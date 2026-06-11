CREATE DATABASE IF NOT EXISTS ecommerce_db;
USE ecommerce_db;

DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS users;

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(80) UNIQUE NOT NULL,
    email VARCHAR(120) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    is_admin BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    description TEXT,
    category VARCHAR(100),
    size VARCHAR(50),
    image_url VARCHAR(500)
);

CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    status VARCHAR(50) DEFAULT 'Pending',
    tracking_number VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- Seed Data using a specialized dataset
-- Electronics / Laptops
INSERT INTO products (name, price, description, category, size, image_url) VALUES 
('MacBook Pro 16"', 2499.99, 'M3 Max Chip, 32GB RAM, 1TB SSD', 'Laptops', '16-inch', 'https://images.unsplash.com/photo-1517336714731-489689fd1ca4?w=500&auto=format&fit=crop&q=60'),
('Dell XPS 13', 999.00, 'Ultra-thin, InfinityEdge Display', 'Laptops', '13-inch', 'https://images.unsplash.com/photo-1593642632823-8f78536788c6?w=500&auto=format&fit=crop&q=60'),
('Alienware m15', 1800.00, 'High-performance gaming laptop', 'Laptops', '15-inch', 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=500&auto=format&fit=crop&q=60'),
('HP Spectre x360', 1200.00, 'Convertible 2-in-1 Laptop', 'Laptops', '14-inch', 'https://images.unsplash.com/photo-1544731612-de7f96afe55f?w=500&auto=format&fit=crop&q=60'),
('Lenovo ThinkPad X1', 1400.00, 'Business flagship, durable', 'Laptops', '14-inch', 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=500&auto=format&fit=crop&q=60'),

-- Mens Dress
('Classic Navy Suit', 199.99, 'Tailored fit for formal events', 'Mens Dress', 'L', 'https://images.unsplash.com/photo-1594938298603-c8148c472997?w=500&auto=format&fit=crop&q=60'),
('Denim Jacket', 79.50, 'Vintage wash, rugged style', 'Mens Dress', 'M', 'https://images.unsplash.com/photo-1617137968427-85924c809a29?w=500&auto=format&fit=crop&q=60'),
('Cotton Polo Shirt', 45.00, 'Soft breathable fabric', 'Mens Dress', 'M', 'https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=500&auto=format&fit=crop&q=60'),
('Linen Shirt', 55.00, 'Perfect for summer breeze', 'Mens Dress', 'L', 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=500&auto=format&fit=crop&q=60'),
('Chino Pants', 60.00, 'Slim fit khaki chinos', 'Mens Dress', '32', 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=500&auto=format&fit=crop&q=60'),
('Leather Jacket', 150.00, 'Genuine leather biker jacket', 'Mens Dress', 'L', 'https://images.unsplash.com/photo-1487222477894-8943e31ef7b2?w=500&auto=format&fit=crop&q=60'),
('Formal White Shirt', 40.00, 'Crisp white cotton shirt', 'Mens Dress', 'M', 'https://images.unsplash.com/photo-1620012253295-c15cc3ef1887?w=500&auto=format&fit=crop&q=60'),

-- Womens Dress
('Summer Floral Dress', 59.99, 'Lightweight and colorful', 'Womens Dress', 'S', 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=500&auto=format&fit=crop&q=60'),
('Evening Gown', 150.00, 'Elegant red velvet gown', 'Womens Dress', 'M', 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=500&auto=format&fit=crop&q=60'),
('Office Blazer', 85.00, 'Sharp look for work', 'Womens Dress', 'M', 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=500&auto=format&fit=crop&q=60'),
('Boho Maxi Dress', 70.00, 'Relaxed fit with patterns', 'Womens Dress', 'L', 'https://images.unsplash.com/photo-1605763240004-7b93b172d7f6?w=500&auto=format&fit=crop&q=60'),
('Denim Skirt', 45.00, 'Classic blue denim', 'Womens Dress', 'S', 'https://images.unsplash.com/photo-1582142327529-e85d852077e6?w=500&auto=format&fit=crop&q=60'),
('Silk Blouse', 90.00, 'Premium silk material', 'Womens Dress', 'M', 'https://images.unsplash.com/photo-1564257631407-4deb1f99d992?w=500&auto=format&fit=crop&q=60'),

-- Shoes
('Nike Air Max', 120.00, 'Maximum comfort for running', 'Shoes', '10', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&auto=format&fit=crop&q=60'),
('Leather Loafers', 95.00, 'Casual business wear', 'Shoes', '9', 'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?w=500&auto=format&fit=crop&q=60'),
('Stiletto Heels', 75.00, 'Classic black pumps', 'Shoes', '7', 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=500&auto=format&fit=crop&q=60'),
('Canvas Sneakers', 40.00, 'Everyday casual wear', 'Shoes', '8', 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=500&auto=format&fit=crop&q=60'),
('Running Trainers', 85.00, 'Lightweight mesh design', 'Shoes', '11', 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=500&auto=format&fit=crop&q=60'),
('Winter Boots', 110.00, 'Warm and waterproof', 'Shoes', '10', 'https://images.unsplash.com/photo-1608256246200-53e635b5b69f?w=500&auto=format&fit=crop&q=60'),

-- Watches
('Minimalist Steel', 149.50, 'Silver band, white face', 'Watches', '40mm', 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60'),
('Luxury Gold', 550.00, 'Gold plated chronograph', 'Watches', '42mm', 'https://images.unsplash.com/photo-1533139502658-0198f920d8e8?w=500&auto=format&fit=crop&q=60'),
('Smart Watch Pro', 299.00, 'Heart rate and GPS', 'Watches', '44mm', 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=500&auto=format&fit=crop&q=60'),
('Diver Watch', 250.00, 'Water resistant 200m', 'Watches', '42mm', 'https://images.unsplash.com/photo-1614164185128-e4ec99c436d7?w=500&auto=format&fit=crop&q=60'),
('Leather Strap Watch', 120.00, 'Classic brown leather', 'Watches', '38mm', 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=500&auto=format&fit=crop&q=60'),

-- Bike Parts
('Carbon Helmet', 89.99, 'Aerodynamic design', 'Bike Parts', 'M', 'https://images.unsplash.com/photo-1557803175-298e8603af3e?w=500&auto=format&fit=crop&q=60'),
('Road Tyres', 45.00, 'High grip compound', 'Bike Parts', '700c', 'https://images.unsplash.com/photo-1578874691223-64558e3caad0?w=500&auto=format&fit=crop&q=60'),
('Bike Light Set', 25.00, 'Front and rear LED', 'Bike Parts', 'Universal', 'https://images.unsplash.com/photo-1563823296813-e6963d3b7696?w=500&auto=format&fit=crop&q=60'),
('Bike Chain', 15.00, 'Durable steel chain', 'Bike Parts', 'Standard', 'https://images.unsplash.com/photo-1511994298241-608e28f14fde?w=500&auto=format&fit=crop&q=60'),
('Handlebar Grips', 20.00, 'Ergonomic rubber grips', 'Bike Parts', 'Standard', 'https://images.unsplash.com/photo-1565597792683-11b93f66c989?w=500&auto=format&fit=crop&q=60'),

-- Water Bottles (New Category)
('Stainless Steel Bottle', 25.00, 'Insulated 24 hours cold', 'Water Bottles', '1L', 'https://images.unsplash.com/photo-1602143407151-5111910545cd?w=500&auto=format&fit=crop&q=60'),
('Glass Water Bottle', 18.00, 'Eco-friendly with sleeve', 'Water Bottles', '750ml', 'https://images.unsplash.com/photo-1605218427368-360fac1539ce?w=500&auto=format&fit=crop&q=60'),
('Sports Squeeze Bottle', 10.00, 'Perfect for gym', 'Water Bottles', '500ml', 'https://images.unsplash.com/photo-1556813296-1c251d5eb82e?w=500&auto=format&fit=crop&q=60'),
('Smart Water Bottle', 45.00, 'Tracks hydration', 'Water Bottles', '600ml', 'https://images.unsplash.com/photo-1620649199342-a89279774619?w=500&auto=format&fit=crop&q=60'),
('Collapsible Bottle', 15.00, 'Space saving design', 'Water Bottles', '500ml', 'https://images.unsplash.com/photo-1613235372330-010eefd9876e?w=500&auto=format&fit=crop&q=60'),

-- Keychains (New Category)
('Leather Keychain', 12.00, 'Handmade genuine leather', 'Keychains', 'Standard', 'https://images.unsplash.com/photo-1598532163257-537aa252309f?w=500&auto=format&fit=crop&q=60'),
('Metal Carabiner', 8.00, 'Heavy duty hook', 'Keychains', 'Medium', 'https://images.unsplash.com/photo-1589382173163-146313337944?w=500&auto=format&fit=crop&q=60'),
('Custom Initial Key', 15.00, 'Personalized letter', 'Keychains', 'Small', 'https://images.unsplash.com/photo-1616428989569-42b47e231154?w=500&auto=format&fit=crop&q=60'),
('Anime Figure Key', 10.00, 'Cute character design', 'Keychains', 'Small', 'https://images.unsplash.com/photo-1629853272995-17215354972e?w=500&auto=format&fit=crop&q=60'),
('Smart Finder Tag', 25.00, 'Never lose your keys', 'Keychains', 'Small', 'https://images.unsplash.com/photo-1632247954152-4464c06f1d22?w=500&auto=format&fit=crop&q=60'),

-- Gym Items (New Category)
('Yoga Mat', 30.00, 'Non-slip premium mat', 'Gym Items', 'Standard', 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=500&auto=format&fit=crop&q=60'),
('Dumbbell Set', 50.00, 'Pair of 5kg weights', 'Gym Items', '5kg', 'https://images.unsplash.com/photo-1633059880785-5eb7dbdca658?w=500&auto=format&fit=crop&q=60'),
('Resistance Bands', 15.00, 'Set of 5 intensity levels', 'Gym Items', 'Set', 'https://images.unsplash.com/photo-1598289431512-b97b0917affc?w=500&auto=format&fit=crop&q=60'),
('Gym Gloves', 18.00, 'Wrist support and grip', 'Gym Items', 'M', 'https://images.unsplash.com/photo-1583454155184-870a1f63aebc?w=500&auto=format&fit=crop&q=60'),
('Foam Roller', 20.00, 'Muscle recovery tool', 'Gym Items', 'Standard', 'https://images.unsplash.com/photo-1600881333168-2ef49b341f30?w=500&auto=format&fit=crop&q=60'),

-- Sunglasses
('Aviator Classics', 150.00, 'Gold frame, green lens', 'Sunglasses', 'OneSize', 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=500&auto=format&fit=crop&q=60'),
('Wayfarer Black', 140.00, 'Iconic acetate frame', 'Sunglasses', 'M', 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=500&auto=format&fit=crop&q=60'),
('Round Metal', 160.00, 'Retro circular lenses', 'Sunglasses', 'S', 'https://images.unsplash.com/photo-1577803645773-f96470509666?w=500&auto=format&fit=crop&q=60'),
('Sport Performance', 120.00, 'Polarized for outdoors', 'Sunglasses', 'L', 'https://images.unsplash.com/photo-1596458397260-2550cb55e2d6?w=500&auto=format&fit=crop&q=60'),
('Cat Eye', 130.00, 'Chic fashion statement', 'Sunglasses', 'M', 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=500&auto=format&fit=crop&q=60'),

-- Backpacks
('Travel Backpack', 95.00, '40L carry-on compatible', 'Backpacks', '40L', 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500&auto=format&fit=crop&q=60'),
('Laptop Rucksack', 65.00, 'Padded sleeve for 16"', 'Backpacks', '25L', 'https://images.unsplash.com/photo-1581605405669-fcdf81165afa?w=500&auto=format&fit=crop&q=60'),
('Hiking Daypack', 80.00, 'Lightweight with hydration', 'Backpacks', '30L', 'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?w=500&auto=format&fit=crop&q=60'),
('Canvas Commuter', 55.00, 'Vintage style durable', 'Backpacks', '20L', 'https://images.unsplash.com/photo-1509762774605-f07235a08f1f?w=500&auto=format&fit=crop&q=60'),
('Mini Leather Pack', 120.00, 'Stylish city day bag', 'Backpacks', '10L', 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=500&auto=format&fit=crop&q=60');
