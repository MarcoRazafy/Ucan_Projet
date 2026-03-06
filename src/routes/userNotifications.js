const express = require('express');
const pool = require('../config/db');
const { authRequired, userOnly, accountActiveRequired, subscriptionRequired } = require('../middleware/auth');

const router = express.Router();
const guard = [authRequired, userOnly, accountActiveRequired, subscriptionRequired];

router.get('/', ...guard, async (req, res) => {
  const { page = 1 } = req.query;
  const limit = 20;
  const offset = (parseInt(page) - 1) * limit;
  try {
    const countResult = await pool.query(
      'SELECT COUNT(*) FROM notification n JOIN notification_status ns ON ns.notification_id = n.id WHERE n.user_id = $1',
      [req.auth.id]
    );
    const result = await pool.query(
      `SELECT n.id, n.type, n.title, n.body, n.publication_id, n.message_id, n.created_at,
              ns.is_read, ns.read_at
       FROM notification n
       JOIN notification_status ns ON ns.notification_id = n.id AND ns.user_id = n.user_id
       WHERE n.user_id = $1
       ORDER BY n.created_at DESC
       LIMIT $2 OFFSET $3`,
      [req.auth.id, limit, offset]
    );
    const unreadRes = await pool.query(
      `SELECT COUNT(*) FROM notification_status ns JOIN notification n ON n.id = ns.notification_id
       WHERE n.user_id = $1 AND ns.is_read = false`,
      [req.auth.id]
    );
    res.json({
      total: parseInt(countResult.rows[0].count),
      unread_count: parseInt(unreadRes.rows[0].count),
      page: parseInt(page),
      limit,
      notifications: result.rows,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/unread-count', ...guard, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT COUNT(*) AS unread_count
       FROM notification_status ns
       JOIN notification n ON n.id = ns.notification_id
       WHERE n.user_id = $1 AND ns.is_read = false`,
      [req.auth.id]
    );
    res.json({ unread_count: parseInt(result.rows[0].unread_count) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/read-all', ...guard, async (req, res) => {
  try {
    const result = await pool.query(
      `UPDATE notification_status SET is_read = true, read_at = now()
       WHERE user_id = $1 AND is_read = false
       RETURNING id`,
      [req.auth.id]
    );
    res.json({ updated: result.rowCount });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/:id/read', ...guard, async (req, res) => {
  try {
    const result = await pool.query(
      `UPDATE notification_status SET is_read = true, read_at = now()
       WHERE notification_id = $1 AND user_id = $2
       RETURNING *`,
      [req.params.id, req.auth.id]
    );
    if (!result.rows[0]) return res.status(404).json({ error: 'Notification introuvable' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
