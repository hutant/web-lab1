const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = 3000;

// Підключення до SQLite
const db = new sqlite3.Database('./db.sqlite');

// Створення таблиці та тестових даних
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL
    )
  `);

  db.get('SELECT COUNT(*) AS count FROM items', (err, row) => {
    if (row.count === 0) {
      const stmt = db.prepare('INSERT INTO items (name) VALUES (?)');
      stmt.run('Ноутбук');
      stmt.run('Смартфон');
      stmt.run('Навушники');
      stmt.finalize();
    }
  });
});

// Папка з клієнтом
app.use(express.static(path.join(__dirname, 'public')));

// API endpoint
app.get('/items', (req, res) => {
  db.all('SELECT id, name FROM items', (err, rows) => {
    res.json(rows);
  });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
