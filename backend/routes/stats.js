const express = require('express');
const pool = require('../config/db');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

router.get('/summary', async (req, res) => {
  const userId = req.userId;

  const [[totals]] = await pool.query(
    `SELECT COUNT(*) AS total_sessions, COALESCE(SUM(duration_minutes),0) AS total_minutes
     FROM study_sessions WHERE user_id = ?`,
    [userId]
  );

  const [byTag] = await pool.query(
    `SELECT MIN(e.id) AS id, e.title AS name, e.color, e.type,
            COALESCE(SUM(ss.duration_minutes),0) AS minutes
     FROM events e
     LEFT JOIN study_sessions ss ON ss.event_id = e.id AND ss.user_id = ?
     WHERE e.user_id = ?
     GROUP BY e.title, e.color, e.type`,
    [userId, userId]
  );

  const [last7Days] = await pool.query(
    `SELECT session_date, COALESCE(SUM(duration_minutes),0) AS minutes
     FROM study_sessions
     WHERE user_id = ? AND session_date >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
     GROUP BY session_date
     ORDER BY session_date ASC`,
    [userId]
  );

  const [[taskCounts]] = await pool.query(
    `SELECT
       SUM(status = 'completed') AS completed,
       SUM(status = 'in_progress') AS in_progress,
       SUM(status = 'pending') AS pending
     FROM tasks WHERE user_id = ?`,
    [userId]
  );

  res.json({ totals, byTag, last7Days, taskCounts });
});

module.exports = router;