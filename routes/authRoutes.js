const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const db = require('../db');
const { JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

router.post(
  '/register',
  [
    body('username').isLength({ min: 3 }).withMessage('Username at least 3 chars'),
    body('password').isLength({ min: 6 }).withMessage('Password at least 6 chars'),
  ],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { username, password } = req.body;
    const hashed = bcrypt.hashSync(password, 10);

    const sql = 'INSERT INTO admins (username, password) VALUES (?, ?)';
    db.run(sql, [username, hashed], function (err) {
      if (err) {
        return res.status(400).json({ message: 'Username already exists or DB error', error: err.message });
      }
      res.status(201).json({ message: 'Admin registered', id: this.lastID });
    });
  }
);

router.post(
  '/login',
  [
    body('username').notEmpty(),
    body('password').notEmpty(),
  ],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { username, password } = req.body;
    const sql = 'SELECT * FROM admins WHERE username = ?';

    db.get(sql, [username], (err, admin) => {
      if (err) return res.status(500).json({ message: 'DB error' });
      if (!admin) return res.status(400).json({ message: 'Invalid credentials' });

      const valid = bcrypt.compareSync(password, admin.password);
      if (!valid) {
        return res.status(400).json({ message: 'Invalid credentials' });
      }

      const token = jwt.sign({ id: admin.id, username: admin.username }, JWT_SECRET, {
        expiresIn: '1h',
      });

      res.json({ message: 'Login successful', token });
    });
  }
);

module.exports = router;
