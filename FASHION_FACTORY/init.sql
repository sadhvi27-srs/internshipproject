CREATE DATABASE IF NOT EXISTS ecommerce;
USE ecommerce;

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(80) UNIQUE NOT NULL,
    email VARCHAR(120) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Products table
CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    main_category VARCHAR(50),
    sub_category VARCHAR(50),
    image_url VARCHAR(500),
    stock INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    price DECIMAL(10,2) NOT NULL
);

-- Cart table
CREATE TABLE IF NOT EXISTS cart (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT DEFAULT 1,
    UNIQUE KEY unique_cart_item (user_id, product_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    total DECIMAL(10,2) NOT NULL,
    address TEXT,
    status VARCHAR(50) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Order Items table
CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- ─── Sample Products (matching the report screenshots) ─────────────────────

-- Men's Clothing
INSERT INTO products (name, description, main_category, sub_category, image_url, stock, price) VALUES
('Boston Cream Oversized T-Shirt', 'Premium cream oversized t-shirt with Boston script print. Relaxed fit with soft cotton blend fabric.', 'Men', 'Clothing', '/static/images/men/clothing/boston-cream-tshirt.jpg', 100, 799.00),
('Gojo Satoru Anime T-Shirt', 'Jujutsu Kaisen inspired black graphic tee featuring Gojo Satoru character. Front pocket print with large back graphic.', 'Men', 'Clothing', '/static/images/men/clothing/gojo-anime-tshirt.jpg', 80, 899.00),
('Itachi Uchiha Anime T-Shirt', 'Naruto inspired printed white tee with crop top and wide-neck design. Bold Japanese kanji print.', 'Men', 'Clothing', '/static/images/men/clothing/itachi-anime-tshirt.jpg', 75, 899.00),
('Pain Naruto Graphic T-Shirt', 'White drop shoulder tee with Naruto Pain character comic panels. Japanese text with barcode print.', 'Men', 'Clothing', '/static/images/men/clothing/naruto-pain-tshirt.jpg', 90, 799.00),
('Faith Over Fear Vintage Tee', 'Acid washed black t-shirt with Inspirational Faith Over Fear text and large back print.', 'Men', 'Clothing', '/static/images/men/clothing/faith-over-fear-tshirt.jpg', 75, 699.00),
('Beige Check Casual Shirt', 'Classic beige checkered shirt for men. Perfect casual wear with comfortable cotton fabric.', 'Men', 'Clothing', '/static/images/men/clothing/beige-check-shirt.jpg', 120, 599.00),
('Denim Blue Casual Shirt', 'Stylish denim blue shirt with button-down collar. Layer over white tee for casual look.', 'Men', 'Clothing', '/static/images/men/clothing/denim-shirt.jpg', 100, 749.00),
('Geometric Party Shirt', 'Bold geometric pattern shirt with white, black, and peach colors. Short sleeve casual wear.', 'Men', 'Clothing', '/static/images/men/clothing/geo-print-shirt.jpg', 65, 649.00),
('Forest Print Ombre Shirt', 'White to black ombre shirt with forest tree print. Unique gradient design with nature theme.', 'Men', 'Clothing', '/static/images/men/clothing/forest-print-shirt.jpg', 70, 699.00),
('Abstract Art Summer Shirt', 'Colorful abstract pattern shirt with circles and waves. Green, white, and orange design.', 'Men', 'Clothing', '/static/images/men/clothing/abstract-print-shirt.jpg', 90, 649.00),
('Dragon Patch Beanie Set', 'Set of 4 knitted beanies in teal, black, white, and grey. Each features unique dragon patch design.', 'Men', 'Clothing', '/static/images/men/clothing/dragon-beanie-set.jpg', 55, 599.00);

-- Men's Accessories
INSERT INTO products (name, description, main_category, sub_category, image_url, stock, price) VALUES
('BENYAR Chronograph Watch', 'Premium mens watch with blue dial and brown leather strap. Multi-function chronograph with date display.', 'Men', 'Accessories', '/static/images/men/accessories/benyar-watch.jpg', 60, 1499.00);

-- Women's Clothing
INSERT INTO products (name, description, main_category, sub_category, image_url, stock, price) VALUES
('Brown 2-Piece Lounge Set', 'Comfortable ribbed brown set with crop top and wide-leg pants. Perfect for casual summer wear.', 'Women', 'Clothing', '/static/images/women/clothing/brown-2piece.jpg', 75, 1299.00),
('Winter Elegant Ensemble', 'Complete winter outfit with brown turtleneck, plaid skirt, trench coat, and ankle boots. Includes handbag.', 'Women', 'Clothing', '/static/images/women/clothing/winter-elegant-ensemble.jpg', 40, 4999.00),
('Floral Vacation Set', 'White top with large pink flower print paired with pink pants. Relaxed fit for vacation wear.', 'Women', 'Clothing', '/static/images/women/clothing/floral-print-set.jpg', 85, 1099.00),
('Pink Floral Kurti with Jeans', 'Vibrant pink short kurti with white floral embroidery on neckline and sleeves. Paired with blue jeans.', 'Women', 'Clothing', '/static/images/women/clothing/pink-floral-kurti.jpg', 90, 899.00),
('Sage Green Co-ord Set', 'Elegant sage green matching top and wide-leg trouser set. Minimalist design perfect for office or casual outings.', 'Women', 'Clothing', '/static/images/women/clothing/sage-green-coord.jpg', 60, 1599.00),
('Boho Printed Maxi Dress', 'Flowy boho-style maxi dress with multicolor print. Lightweight fabric with adjustable straps.', 'Women', 'Clothing', '/static/images/women/clothing/boho-maxi-dress.jpg', 50, 1199.00);

-- Kids Clothing
INSERT INTO products (name, description, main_category, sub_category, image_url, stock, price) VALUES
('Dino Print Kids T-Shirt', 'Fun dinosaur printed t-shirt for kids. Soft cotton, bright colors, durable stitching.', 'Kids', 'Clothing', '/static/images/kids/clothing/dino-tshirt.jpg', 100, 399.00),
('Kids Denim Dungaree', 'Classic blue denim dungaree for kids with adjustable straps. Comfortable and stylish for everyday wear.', 'Kids', 'Clothing', '/static/images/kids/clothing/denim-dungaree.jpg', 80, 699.00),
('Superhero Hoodie', 'Cozy fleece hoodie with superhero print for kids. Kangaroo pocket, warm and comfortable.', 'Kids', 'Clothing', '/static/images/kids/clothing/superhero-hoodie.jpg', 70, 599.00),
('Floral Frock', 'Pretty floral print cotton frock for girls. Flared skirt with bow at the back.', 'Kids', 'Clothing', '/static/images/kids/clothing/floral-frock.jpg', 65, 499.00);
