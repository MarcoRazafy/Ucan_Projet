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

async function findConversationById(conversationId, userId) {
  const result = await pool.query(
    `
    SELECT *
    FROM ai_conversation
    WHERE id = $1
      AND user_id = $2
    LIMIT 1
    `,
    [conversationId, userId]
  );

  return result.rows[0] || null;
}

router.get('/', ...guard, async (req, res) => {
  try {
    const result = await pool.query(
      `
      SELECT
        c.*,
        (
          SELECT m.content
          FROM ai_message m
          WHERE m.ai_conversation_id = c.id
          ORDER BY m.sent_at DESC, m.id DESC
          LIMIT 1
        ) AS last_message,
        (
          SELECT COUNT(*)
          FROM ai_message m
          WHERE m.ai_conversation_id = c.id
            AND m.sender_type = 'AI'
            AND m.is_read_by_user = false
        )::int AS unread_count
      FROM ai_conversation c
      WHERE c.user_id = $1
      ORDER BY c.updated_at DESC, c.id DESC
      `,
      [req.auth.id]
    );

    res.json({
      conversations: result.rows,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', ...guard, async (req, res) => {
  try {
    const result = await pool.query(
      `
      INSERT INTO ai_conversation (user_id, title)
      VALUES ($1, $2)
      RETURNING *
      `,
      [req.auth.id, 'Nouveau chat']
    );

    res.status(201).json({
      success: true,
      conversation: {
        ...result.rows[0],
        last_message: null,
        unread_count: 0,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/:id', ...guard, async (req, res) => {
  try {
    const conversationId = Number(req.params.id);
    const title = String(req.body.title || '').trim();

    if (!conversationId) {
      return res.status(400).json({ error: 'Conversation invalide' });
    }

    if (!title) {
      return res.status(400).json({ error: 'Titre requis' });
    }

    const conv = await findConversationById(conversationId, req.auth.id);

    if (!conv) {
      return res.status(404).json({ error: 'Conversation introuvable' });
    }

    const result = await pool.query(
      `
      UPDATE ai_conversation
      SET title = LEFT($1, 120),
          updated_at = now()
      WHERE id = $2
      RETURNING *
      `,
      [title, conversationId]
    );

    res.json({
      success: true,
      conversation: result.rows[0],
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', ...guard, async (req, res) => {
  try {
    const conversationId = Number(req.params.id);

    if (!conversationId) {
      return res.status(400).json({ error: 'Conversation invalide' });
    }

    const conv = await findConversationById(conversationId, req.auth.id);

    if (!conv) {
      return res.status(404).json({ error: 'Conversation introuvable' });
    }

    await pool.query(
      `
      DELETE FROM ai_message
      WHERE ai_conversation_id = $1
      `,
      [conversationId]
    );

    await pool.query(
      `
      DELETE FROM ai_conversation
      WHERE id = $1
      `,
      [conversationId]
    );

    res.json({
      success: true,
      deleted_id: conversationId,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id/messages', ...guard, async (req, res) => {
  try {
    const conversationId = Number(req.params.id);

    if (!conversationId) {
      return res.status(400).json({ error: 'Conversation invalide' });
    }

    const conv = await findConversationById(conversationId, req.auth.id);

    if (!conv) {
      return res.status(404).json({ error: 'Conversation introuvable' });
    }

    const messages = await pool.query(
      `
      SELECT *
      FROM ai_message
      WHERE ai_conversation_id = $1
      ORDER BY sent_at ASC, id ASC
      `,
      [conversationId]
    );

    await pool.query(
      `
      UPDATE ai_message
      SET is_read_by_user = true
      WHERE ai_conversation_id = $1
        AND sender_type = 'AI'
        AND is_read_by_user = false
      `,
      [conversationId]
    );

    res.json({
      conversation: conv,
      messages: messages.rows,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:id/messages', ...guard, async (req, res) => {
  const content = String(req.body.content || '').trim();

  if (!content) {
    return res.status(400).json({ error: 'Contenu requis' });
  }

  try {
    const conversationId = Number(req.params.id);

    if (!conversationId) {
      return res.status(400).json({ error: 'Conversation invalide' });
    }

    const conv = await findConversationById(conversationId, req.auth.id);

    if (!conv) {
      return res.status(404).json({ error: 'Conversation introuvable' });
    }

    const userResult = await pool.query(
      `
      SELECT id, name, email
      FROM app_user
      WHERE id = $1
      `,
      [req.auth.id]
    );

    const user = userResult.rows[0] || {
      id: req.auth.id,
      name: null,
      email: null,
    };

    const userMsgResult = await pool.query(
      `
      INSERT INTO ai_message (
        ai_conversation_id,
        sender_type,
        content,
        is_read_by_user
      )
      VALUES ($1, 'USER', $2, true)
      RETURNING *
      `,
      [conversationId, content]
    );

  const shouldRename =
    !conv.title ||
    conv.title.trim() === '' ||
    conv.title === 'Nouveau chat';

  const autoTitle = shouldRename
    ? content.slice(0, 60) + (content.length > 60 ? '…' : '')
    : conv.title;

    if (!conv.title || conv.title.trim() === '' || conv.title === 'Nouveau chat') {
      await pool.query(
        `
        UPDATE ai_conversation
        SET title = LEFT($1, 60)
        WHERE id = $2
        `,
        [content, conversationId]
      );
    }

    await pool.query(
      `
      UPDATE ai_conversation
      SET updated_at = now()
      WHERE id = $1
      `,
      [conversationId]
    );

    let aiReplyText =
      "Merci pour votre message. L’assistant UCAN n’est pas disponible pour le moment.";

    try {
      const aiResult = await askUcanAssistant({
        message: content,
        user,
        conversationId,
      });

      aiReplyText = String(aiResult.reply || '').trim() || aiReplyText;
    } catch (aiError) {
      console.error('Erreur appel assistant IA:', aiError.message);
    }

    const aiMsgResult = await pool.query(
      `
      INSERT INTO ai_message (
        ai_conversation_id,
        sender_type,
        content,
        is_read_by_user
      )
      VALUES ($1, 'AI', $2, false)
      RETURNING *
      `,
      [conversationId, aiReplyText]
    );

    await pool.query(
      `
      UPDATE ai_conversation
      SET updated_at = now()
      WHERE id = $1
      `,
      [conversationId]
    );

    const updatedConvResult = await pool.query(
      `
      SELECT
        c.*,
        (
          SELECT m.content
          FROM ai_message m
          WHERE m.ai_conversation_id = c.id
          ORDER BY m.sent_at DESC, m.id DESC
          LIMIT 1
        ) AS last_message,
        (
          SELECT COUNT(*)
          FROM ai_message m
          WHERE m.ai_conversation_id = c.id
            AND m.sender_type = 'AI'
            AND m.is_read_by_user = false
        )::int AS unread_count
      FROM ai_conversation c
      WHERE c.id = $1
      LIMIT 1
      `,
      [conversationId]
    );

    return res.status(201).json({
      success: true,
      conversation: updatedConvResult.rows[0],
      user_message: userMsgResult.rows[0],
      ai_message: aiMsgResult.rows[0],
      reply: aiMsgResult.rows[0].content,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;