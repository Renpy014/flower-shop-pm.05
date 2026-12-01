-- 1. Таблица ролей (Админ, Клиент)
CREATE TABLE roles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) NOT NULL
);

-- 2. Таблица пользователей
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  login VARCHAR(50) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  phone VARCHAR(20),
  email VARCHAR(100),
  role_id INT DEFAULT 2,
  FOREIGN KEY (role_id) REFERENCES roles(id)
);

-- Индекс для быстрого поиска по логину
CREATE INDEX idx_user_login ON users(login);

-- 3. Таблица товаров (Цветы, букеты)
CREATE TABLE products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  stock_quantity INT DEFAULT 0
);

-- 4. Таблица заказов
CREATE TABLE orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  status VARCHAR(20) DEFAULT 'new',
  total_amount DECIMAL(10,2) DEFAULT 0,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- 5. Состав заказа 
CREATE TABLE order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT,
  product_id INT,
  quantity INT NOT NULL,
  price_at_purchase DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id),
  FOREIGN KEY (product_id) REFERENCES products(id)
);

-- 6. Таблица логов изменений статусов 
CREATE TABLE request_log (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT,
  old_status VARCHAR(20),
  new_status VARCHAR(20),
  changed_by INT,
  changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id),
  FOREIGN KEY (changed_by) REFERENCES users(id)
);

-- ТЕСТОВЫЕ ДАННЫЕ 
INSERT INTO roles (name) VALUES ('admin'), ('user');

INSERT INTO users (login, password_hash, full_name, phone, email, role_id) VALUES 
('admin', 'admin123', 'Администратор Магазина', '8(999)111-22-33', 'admin@flowers.ru', 1),
('ivan', 'ivan123', 'Иван Петров', '8(999)444-55-66', 'ivan@mail.ru', 2);

INSERT INTO products (name, description, price, stock_quantity) VALUES 
('Роза красная 60 см', 'Классическая красная роза', 150.00, 100),
('Букет "Весеннее настроение"', 'Тюльпаны и нарциссы', 2500.00, 10),
('Орхидея Фаленопсис', 'Белая орхидея в кашпо', 1200.00, 5);

INSERT INTO orders (user_id, status, total_amount) VALUES 
(2, 'new', 2500.00),
(2, 'delivered', 150.00);