const express = require('express');
const { body, validationResult } = require('express-validator');
const db = require('../db');
const { auth } = require('../middleware/auth');

const router = express.Router();

const employeeValidators = [
  body('name').notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('position').notEmpty().withMessage('Position is required'),
  body('salary').isFloat({ gt: 0 }).withMessage('Salary must be a positive number'),
];

router.post('/', auth, employeeValidators, (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { name, email, position, salary } = req.body;
  const sql = 'INSERT INTO employees (name, email, position, salary) VALUES (?, ?, ?, ?)';

  db.run(sql, [name, email, position, salary], function (err) {
    if (err) {
      return res.status(400).json({ message: 'DB error (maybe duplicate email)', error: err.message });
    }
    res.status(201).json({ id: this.lastID, name, email, position, salary });
  });
});

router.get('/', auth, (req, res) => {
  const sql = 'SELECT * FROM employees';
  db.all(sql, [], (err, rows) => {
    if (err) return res.status(500).json({ message: 'DB error' });
    res.json(rows);
  });
});

router.get('/:id', auth, (req, res) => {
  const sql = 'SELECT * FROM employees WHERE id = ?';
  db.get(sql, [req.params.id], (err, row) => {
    if (err) return res.status(500).json({ message: 'DB error' });
    if (!row) return res.status(404).json({ message: 'Employee not found' });
    res.json(row);
  });
});

router.put('/:id', auth, employeeValidators, (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { name, email, position, salary } = req.body;
  const sql = 'UPDATE employees SET name = ?, email = ?, position = ?, salary = ? WHERE id = ?';

  db.run(sql, [name, email, position, salary, req.params.id], function (err) {
    if (err) return res.status(400).json({ message: 'DB error', error: err.message });
    if (this.changes === 0) return res.status(404).json({ message: 'Employee not found' });
    res.json({ id: req.params.id, name, email, position, salary });
  });
});

router.delete('/:id', auth, (req, res) => {
  const sql = 'DELETE FROM employees WHERE id = ?';
  db.run(sql, [req.params.id], function (err) {
    if (err) return res.status(500).json({ message: 'DB error' });
    if (this.changes === 0) return res.status(404).json({ message: 'Employee not found' });
    res.json({ message: 'Employee deleted' });
  });
});

module.exports = router;
