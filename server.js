const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '', 
    database: 'FlowerShopDB'
});

db.connect((err) => {
    if (err) return console.error('❌ Ошибка БД:', err.message);
    console.log('✅ Подключение к MySQL установлено!');
});

// --- РЕГИСТРАЦИЯ И АВТОРИЗАЦИЯ ---
app.post('/api/register', (req, res) => {
    const { login, password, full_name, phone, email } = req.body;
    const checkSql = "SELECT * FROM users WHERE login = ?";
    db.query(checkSql, [login], (err, results) => {
        if (err) return res.status(500).json({ error: "Ошибка сервера" });
        if (results.length > 0) return res.status(400).json({ error: "Логин занят!" });
        
        const insertSql = "INSERT INTO users (login, password_hash, full_name, phone, email, role_id) VALUES (?, ?, ?, ?, ?, 2)";
        db.query(insertSql, [login, password, full_name, phone, email], (err) => {
            if (err) return res.status(500).json({ error: "Ошибка при сохранении" });
            res.status(201).json({ message: "Регистрация успешна!" });
        });
    });
});

app.post('/api/login', (req, res) => {
    const { login, password } = req.body;
    const sql = "SELECT * FROM users WHERE login = ? AND password_hash = ?";
    db.query(sql, [login, password], (err, results) => {
        if (err) return res.status(500).json({ error: "Ошибка сервера" });
        if (results.length === 0) return res.status(401).json({ error: "Неверный логин или пароль" });
        
        const user = results[0];
        // Возвращаем ID пользователя тоже!
        res.json({ message: "Успешный вход", user: { id: user.id, name: user.full_name, role: user.role_id } });
    });
});

// --- НОВОЕ: ПОЛУЧЕНИЕ ЗАКАЗОВ ПОЛЬЗОВАТЕЛЯ ---
app.get('/api/orders/:userId', (req, res) => {
    const userId = req.params.userId;
    // Сложный запрос, который собирает инфу из трех таблиц (заказы, состав, товары)
    const sql = `
        SELECT o.id, o.created_at, o.total_amount, o.status, p.name as product_name, oi.quantity 
        FROM orders o
        JOIN order_items oi ON o.id = oi.order_id
        JOIN products p ON oi.product_id = p.id
        WHERE o.user_id = ?
        ORDER BY o.id DESC
    `;
    db.query(sql, [userId], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// --- НОВОЕ: СОЗДАНИЕ ЗАКАЗА ---
app.post('/api/orders', (req, res) => {
    const { user_id, product_id, quantity, total_amount } = req.body;
    
    // 1. Создаем сам заказ
    const sqlOrder = "INSERT INTO orders (user_id, status, total_amount) VALUES (?, 'new', ?)";
    db.query(sqlOrder, [user_id, total_amount], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        
        const orderId = result.insertId; // Получаем ID только что созданного заказа
        
        // 2. Добавляем товар в состав заказа
        const sqlItem = "INSERT INTO order_items (order_id, product_id, quantity, price_at_purchase) VALUES (?, ?, ?, ?)";
        // Для простоты вычисляем цену за штуку
        const pricePerItem = total_amount / quantity; 
        
        db.query(sqlItem, [orderId, product_id, quantity, pricePerItem], (err2) => {
            if (err2) return res.status(500).json({ error: err2.message });
            res.status(201).json({ message: "Заказ успешно создан!" });
        });
    });
});

app.listen(3000, () => console.log(`🚀 Сервер запущен на http://localhost:3000`));

3