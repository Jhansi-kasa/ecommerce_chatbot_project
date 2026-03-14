CREATE DATABASE ecommerce_chatbot;
USE ecommerce_chatbot;

CREATE TABLE products (
id INT AUTO_INCREMENT PRIMARY KEY,
asin VARCHAR(50),
title TEXT,
image_url TEXT,
product_url TEXT,
rating FLOAT,
reviews INT,
price FLOAT,
category_id INT,
is_best_seller BOOLEAN,
bought_last_month INT
);
CREATE TABLE categories (
    id INT PRIMARY KEY,
    category_name VARCHAR(255)
);

