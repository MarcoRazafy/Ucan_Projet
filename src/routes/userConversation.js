const express = require('express');
const pool = require('../config/db');
const { authRequired, userOnly, accountActiveRequired, subscriptionRequired } = require('../middleware/auth');
// const { askUcanAssistant } = require('../../services/aiChatbot');

const router = express.Router();
const guard = [authRequired, userOnly, accountActiveRequired, subscriptionRequired];

async function getOrCreateConversation(userId) {
  let result = await pool.query('SELECT * FROM conversation WHERE user_id = $1', [userId]);
  if (result.rows[0]) return result.rows[0];

  result = await pool.query(
    'INSERT INTO conversation (user_id) VALUES ($1) RETURNING *',
    [userId]
  );
  return result.rows[0];
}

router.get('/', ...guard, async (req, res) => {
  try {
    const conv = await getOrCreateConversation(req.auth.id);
    res.json(conv);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/messages', ...guard, async (req, res) => {
  try {
    const conv = await getOrCreateConversation(req.auth.id);

    const messages = await pool.query(
      'SELECT * FROM message WHERE conversation_id = $1 ORDER BY sent_at ASC',
      [conv.id]
    );

    await pool.query(
      `UPDATE message
       SET is_read_by_user = true
       WHERE conversation_id = $1
         AND sender_type = 'ADMIN'
         AND is_read_by_user = false`,
      [conv.id]
    );

    res.json({ conversation: conv, messages: messages.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/messages/unread-count', ...guard, async (req, res) => {
  try {
    const conv = await getOrCreateConversation(req.auth.id);

    const result = await pool.query(
      `SELECT COUNT(*) AS unread_count
       FROM message
       WHERE conversation_id = $1
         AND sender_type = 'ADMIN'
         AND is_read_by_user = false`,
      [conv.id]
    );

    res.json({
      unread_count: parseInt(result.rows[0].unread_count, 10) || 0,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/messages', ...guard, async (req, res) => {
  const content = String(req.body.content || '').trim();

  if (!content) {
    return res.status(400).json({ error: 'Contenu requis' });
  }

  try {
    const conv = await getOrCreateConversation(req.auth.id);

    const userMsgResult = await pool.query(
      `INSERT INTO message (
        conversation_id,
        sender_type,
        sender_user_id,
        content,
        is_read_by_user,
        is_read_by_admin
      )
      VALUES ($1, 'USER', $2, $3, true, false)
      RETURNING *`,
      [conv.id, req.auth.id, content]
    );

    await pool.query(
      `UPDATE conversation
       SET updated_at = now()
       WHERE id = $1`,
      [conv.id]
    );

    return res.status(201).json({
      success: true,
      conversation_id: conv.id,
      message: userMsgResult.rows[0],
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;