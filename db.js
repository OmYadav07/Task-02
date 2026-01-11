const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./employees.db');
const bcrypt = require('bcryptjs');

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL
    )
  `);

  db.get('SELECT COUNT(*) AS count FROM admins', (err, row) => {
  if (!err && row.count === 0) {
    const hashed = bcrypt.hashSync('admin123', 10);
    db.run(
      'INSERT INTO admins (username, password) VALUES (?, ?)',
      ['admin', hashed]
    );
  }
  });

  db.run(`
    CREATE TABLE IF NOT EXISTS employees (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      position TEXT NOT NULL,
      salary REAL NOT NULL
    )
  `);
});

module.exports = db;
