const express = require('express');
const pool = require('../config/db');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

router.get('/', async (req, res) => {
  const [rows] = await pool.query(
    `SELECT ss.*, e.title AS event_title, e.color AS event_color, e.type AS event_type, t.title AS task_title
     FROM study_sessions ss
     LEFT JOIN events e ON ss.event_id = e.id
     LEFT JOIN tasks t ON ss.task_id = t.id
     WHERE ss.user_id = ? ORDER BY ss.session_date DESC, ss.id DESC`,
    [req.userId]
  );
  res.json(rows);
});

router.post('/', async (req, res) => {
  const { event_id, task_id, duration_minutes, session_date, notes } = req.body;
  if (!duration_minutes || !session_date) {
    return res.status(400).json({ message: 'duration_minutes and session_date are required' });
  }

  const [result] = await pool.query(
    `INSERT INTO study_sessions (user_id, event_id, task_id, duration_minutes, session_date, notes)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [req.userId, event_id || null, task_id || null, duration_minutes, session_date, notes || null]
  );
  res.status(201).json({ id: result.insertId, message: 'Session logged' });
});

router.delete('/:id', async (req, res) => {
  await pool.query('DELETE FROM study_sessions WHERE id = ? AND user_id = ?', [req.params.id, req.userId]);
  res.json({ message: 'Deleted' });
});

module.exports = router;