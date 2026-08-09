const express = require('express');
const pool = require('../config/db');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

router.get('/', async (req, res) => {
  const { status, from, to } = req.query;
  let query = `SELECT t.*, e.title AS event_title, e.color AS event_color, e.type AS event_type
               FROM tasks t LEFT JOIN events e ON t.event_id = e.id
               WHERE t.user_id = ?`;
  const params = [req.userId];

  if (status) {
    query += ' AND t.status = ?';
    params.push(status);
  }
  if (from) {
    query += ' AND t.due_date >= ?';
    params.push(from);
  }
  if (to) {
    query += ' AND t.due_date <= ?';
    params.push(to);
  }
  query += ' ORDER BY t.due_date IS NULL, t.due_date ASC';

  const [rows] = await pool.query(query, params);
  res.json(rows);
});

router.post('/', async (req, res) => {
  const { event_id, title, description, due_date, priority, color } = req.body;
  if (!title) return res.status(400).json({ message: 'Title is required' });

  const [result] = await pool.query(
    `INSERT INTO tasks (user_id, event_id, title, description, due_date, priority, color)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [req.userId, event_id || null, title, description || null, due_date || null, priority || 'medium', color || null]
  );
  res.status(201).json({ id: result.insertId, message: 'Task created' });
});

router.put('/:id', async (req, res) => {
  const { event_id, title, description, due_date, priority, status, color } = req.body;
  await pool.query(
    `UPDATE tasks SET event_id = ?, title = ?, description = ?, due_date = ?, priority = ?, status = ?, color = ?
     WHERE id = ? AND user_id = ?`,
    [event_id || null, title, description, due_date, priority, status, color || null, req.params.id, req.userId]
  );
  res.json({ message: 'Updated' });
});

router.patch('/:id/status', async (req, res) => {
  const { status } = req.body;
  await pool.query(
    'UPDATE tasks SET status = ? WHERE id = ? AND user_id = ?',
    [status, req.params.id, req.userId]
  );
  res.json({ message: 'Status updated' });
});

router.patch('/:id/color', async (req, res) => {
  const { color } = req.body;
  if (!color) return res.status(400).json({ message: 'color is required' });
  await pool.query('UPDATE tasks SET color = ? WHERE id = ? AND user_id = ?', [color, req.params.id, req.userId]);
  res.json({ message: 'Color updated' });
});

router.delete('/:id', async (req, res) => {
  await pool.query('DELETE FROM tasks WHERE id = ? AND user_id = ?', [req.params.id, req.userId]);
  res.json({ message: 'Deleted' });
});

module.exports = router;