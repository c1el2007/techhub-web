-- TechHub – Đề tài 10 Nhóm 2 (MySQL 8). CHÚ Ý: chạy lại sẽ xóa dữ liệu cũ.
CREATE DATABASE IF NOT EXISTS techhub CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE techhub;
DROP TABLE IF EXISTS news, products, categories, users;

CREATE TABLE categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  type ENUM('product','news') NOT NULL DEFAULT 'product',
  description VARCHAR(255) NOT NULL DEFAULT '',
  icon VARCHAR(50) NOT NULL DEFAULT '',
  UNIQUE KEY uq_category (name, type)
);

CREATE TABLE products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  category_id INT NOT NULL,
  name VARCHAR(200) NOT NULL,
  brand VARCHAR(80) NOT NULL DEFAULT 'TechHub',
  price BIGINT NOT NULL,
  original_price BIGINT NULL,
  stock INT NOT NULL DEFAULT 0,
  status ENUM('active','hidden') NOT NULL DEFAULT 'active',
  image VARCHAR(500) NOT NULL DEFAULT '',
  short_desc VARCHAR(500) NOT NULL DEFAULT '',
  description TEXT,
  rating DECIMAL(2,1) NOT NULL DEFAULT 5.0,
  review_count INT NOT NULL DEFAULT 0,
  badge VARCHAR(50) NOT NULL DEFAULT '',
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  warranty VARCHAR(255) NOT NULL DEFAULT 'Bảo hành chính hãng 12 tháng',
  specs JSON,
  highlights JSON,
  tags JSON,
  created_at DATE NOT NULL DEFAULT (CURRENT_DATE),
  FOREIGN KEY (category_id) REFERENCES categories(id)
);

CREATE TABLE news (
  id INT AUTO_INCREMENT PRIMARY KEY,
  category_id INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  author VARCHAR(100) NOT NULL DEFAULT 'Ban biên tập TechHub',
  summary VARCHAR(600) NOT NULL DEFAULT '',
  content MEDIUMTEXT,
  image VARCHAR(500) NOT NULL DEFAULT '',
  status ENUM('published','draft') NOT NULL DEFAULT 'draft',
  views INT NOT NULL DEFAULT 0,
  read_minutes INT NULL,
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  tags JSON,
  related_product_ids JSON,
  created_at DATE NOT NULL DEFAULT (CURRENT_DATE),
  FOREIGN KEY (category_id) REFERENCES categories(id)
);

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  username VARCHAR(50) NOT NULL UNIQUE,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,
  role ENUM('admin','editor','user') NOT NULL DEFAULT 'user'
);
