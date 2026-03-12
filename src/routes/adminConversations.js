const express = require('express');
const pool = require('../config/db');
const { authRequired, adminOnly } = require('../middleware/auth');

const router = express.Router();
const guard = [authRequired, adminOnly];

router.get('/', ...guard, async (req, res) => {
  const { page = 1 } = req.query;
  const limit = 20;
  const offset = (parseInt(page) - 1) * limit;
  try {
    const countResult = await pool.query('SELECT COUNT(*) FROM conversation');
    const result = await pool.query(
      `SELECT c.id, c.user_id, c.created_at, c.updated_at,
              u.name AS user_name, u.email AS user_email,
              (SELECT content FROM message WHERE conversation_id = c.id ORDER BY sent_at DESC LIMIT 1) AS last_message,
              (SELECT sent_at FROM message WHERE conversation_id = c.id ORDER BY sent_at DESC LIMIT 1) AS last_message_at,
              (SELECT COUNT(*) FROM message WHERE conversation_id = c.id AND is_read_by_admin = false AND sender_type = 'USER') AS unread_count
       FROM conversation c
       JOIN app_user u ON u.id = c.user_id
       ORDER BY last_message_at DESC NULLS LAST
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );
    res.json({ total: parseInt(countResult.rows[0].count), page: parseInt(page), limit, conversations: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id/messages', ...guard, async (req, res) => {
  try {
    const conv = await pool.query('SELECT * FROM conversation WHERE id = $1', [req.params.id]);
    if (!conv.rows[0]) return res.status(404).json({ error: 'Conversation introuvable' });

    const messages = await pool.query(
      'SELECT * FROM message WHERE conversation_id = $1 ORDER BY sent_at ASC',
      [req.params.id]
    );

    await pool.query(
      `UPDATE message SET is_read_by_admin = true
       WHERE conversation_id = $1 AND sender_type = 'USER' AND is_read_by_admin = false`,
      [req.params.id]
    );

    res.json({ conversation: conv.rows[0], messages: messages.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:id/messages', ...guard, async (req, res) => {
  const { content } = req.body;
  if (!content) return res.status(400).json({ error: 'Contenu requis' });

  try {
    const conv = await pool.query(
      'SELECT * FROM conversation WHERE id = $1',
      [req.params.id]
    );
    if (!conv.rows[0]) return res.status(404).json({ error: 'Conversation introuvable' });

    const msg = await pool.query(
      `INSERT INTO message (
          conversation_id,
          sender_type,
          sender_admin_id,
          content,
          is_read_by_admin,
          is_read_by_user
      )
      VALUES ($1, 'ADMIN', $2, $3, true, false)
      RETURNING *`,
      [req.params.id, req.auth.id, content]
    );

    await pool.query(
      `UPDATE conversation SET updated_at = now() WHERE id = $1`,
      [req.params.id]
    );

    const userId = conv.rows[0].user_id;
    const notif = await pool.query(
      `INSERT INTO notification (user_id, type, title, body, message_id)
       VALUES ($1, 'NEW_MESSAGE', 'Nouveau message', $2, $3)
       RETURNING id`,
      [userId, content.substring(0, 100), msg.rows[0].id]
    );
    await pool.query(
      `INSERT INTO notification_status (user_id, notification_id) VALUES ($1, $2)
       ON CONFLICT DO NOTHING`,
      [userId, notif.rows[0].id]
    );

    res.status(201).json(msg.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
