const express = require('express');
const pool = require('../config/db');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

router.get('/', async (req, res) => {
  const [rows] = await pool.query(
    'SELECT * FROM events WHERE user_id = ? ORDER BY recurring DESC, event_date ASC, day_of_week ASC',
    [req.userId]
  );
  res.json(rows);
});

router.post('/', async (req, res) => {
  const { title, type, recurring, day_of_week, event_date, start_date, end_date, start_time, end_time, location, color } = req.body;

  if (!title) return res.status(400).json({ message: 'Title is required' });
  if (recurring && (day_of_week === undefined || day_of_week === null || day_of_week === '')) {
    return res.status(400).json({ message: 'day_of_week is required for recurring events' });
  }
  if (!recurring && !event_date) {
    return res.status(400).json({ message: 'event_date is required for one-off events' });
  }

  const [result] = await pool.query(
    `INSERT INTO events (user_id, title, type, recurring, day_of_week, event_date, start_date, end_date, start_time, end_time, location, color)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      req.userId, title, type || 'other', !!recurring,
      recurring ? day_of_week : null,
      recurring ? null : event_date,
      recurring ? (start_date || null) : null,
      recurring ? (end_date || null) : null,
      start_time || null, end_time || null, location || null, color || '#6366f1'
    ]
  );
  res.status(201).json({ id: result.insertId, message: 'Event created' });
});

router.put('/:id', async (req, res) => {
  const { title, type, recurring, day_of_week, event_date, start_date, end_date, start_time, end_time, location, color } = req.body;
  await pool.query(
    `UPDATE events SET title = ?, type = ?, recurring = ?, day_of_week = ?, event_date = ?,
     start_date = ?, end_date = ?, start_time = ?, end_time = ?, location = ?, color = ?
     WHERE id = ? AND user_id = ?`,
    [
      title, type || 'other', !!recurring,
      recurring ? day_of_week : null,
      recurring ? null : event_date,
      recurring ? (start_date || null) : null,
      recurring ? (end_date || null) : null,
      start_time || null, end_time || null, location || null, color || '#6366f1',
      req.params.id, req.userId
    ]
  );
  res.json({ message: 'Updated' });
});

router.patch('/:id/color', async (req, res) => {
  const { color } = req.body;
  if (!color) return res.status(400).json({ message: 'color is required' });
  await pool.query('UPDATE events SET color = ? WHERE id = ? AND user_id = ?', [color, req.params.id, req.userId]);
  res.json({ message: 'Color updated' });
});

router.delete('/:id', async (req, res) => {
  await pool.query('DELETE FROM events WHERE id = ? AND user_id = ?', [req.params.id, req.userId]);
  res.json({ message: 'Deleted' });
});

module.exports = router;