const express = require('express');
const pool = require('../config/db');
const {
  authRequired,
  userOnly,
  accountActiveRequired,
  subscriptionRequired,
} = require('../middleware/auth');
const { askUcanAssistant } = require('../../services/aiChatbot');

const router = express.Router();
const guard = [authRequired, userOnly, accountActiveRequired, subscriptionRequired];

async function getOrCreateAiConversation(userId) {
  let result = await pool.query(
    'SELECT * FROM ai_conversation WHERE user_id = $1',
    [userId]
  );

  if (result.rows[0]) return result.rows[0];

  result = await pool.query(
    `INSERT INTO ai_conversation (user_id)
     VALUES ($1)
     RETURNING *`,
    [userId]
  );

  return result.rows[0];
}

router.get('/', ...guard, async (req, res) => {
  try {
    const conv = await getOrCreateAiConversation(req.auth.id);
    res.json(conv);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/messages', ...guard, async (req, res) => {
  try {
    const conv = await getOrCreateAiConversation(req.auth.id);

    const messages = await pool.query(
      `SELECT *
       FROM ai_message
       WHERE ai_conversation_id = $1
       ORDER BY sent_at ASC`,
      [conv.id]
    );

    await pool.query(
      `UPDATE ai_message
       SET is_read_by_user = true
       WHERE ai_conversation_id = $1
         AND sender_type = 'AI'
         AND is_read_by_user = false`,
      [conv.id]
    );

    res.json({
      conversation: conv,
      messages: messages.rows,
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
    const conv = await getOrCreateAiConversation(req.auth.id);

    const userResult = await pool.query(
      `SELECT id, name, email
       FROM app_user
       WHERE id = $1`,
      [req.auth.id]
    );

    const user = userResult.rows[0] || {
      id: req.auth.id,
      name: null,
      email: null,
    };

    const userMsgResult = await pool.query(
      `INSERT INTO ai_message (
        ai_conversation_id,
        sender_type,
        content,
        is_read_by_user
      )
      VALUES ($1, 'USER', $2, true)
      RETURNING *`,
      [conv.id, content]
    );

    await pool.query(
      `UPDATE ai_conversation
       SET updated_at = now()
       WHERE id = $1`,
      [conv.id]
    );

    let aiReplyText =
      "Merci pour votre message. L’assistant UCAN n’est pas disponible pour le moment.";

    try {
      const aiResult = await askUcanAssistant({
        message: content,
        user,
        conversationId: conv.id,
      });

      aiReplyText = String(aiResult.reply || '').trim() || aiReplyText;
    } catch (aiError) {
      console.error('Erreur appel n8n:', aiError.message);
    }

    const aiMsgResult = await pool.query(
      `INSERT INTO ai_message (
        ai_conversation_id,
        sender_type,
        content,
        is_read_by_user
      )
      VALUES ($1, 'AI', $2, false)
      RETURNING *`,
      [conv.id, aiReplyText]
    );

    await pool.query(
      `UPDATE ai_conversation
       SET updated_at = now()
       WHERE id = $1`,
      [conv.id]
    );

    return res.status(201).json({
      success: true,
      conversation_id: conv.id,
      user_message: userMsgResult.rows[0],
      ai_message: aiMsgResult.rows[0],
      reply: aiMsgResult.rows[0].content,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;