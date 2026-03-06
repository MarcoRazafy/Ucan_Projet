const express = require('express');
const path = require('path');
const pool = require('../config/db');
const { authRequired, adminOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();
const guard = [authRequired, adminOnly];
const VALID_CATEGORIES = ['IMMIGRATION', 'JOB', 'ETUDE'];

async function fanOutNotifications(pubId, title, adminId) {
  const users = await pool.query(
    "SELECT id FROM app_user WHERE status = 'ACTIVE' AND subscription_expires_at >= now()"
  );
  if (users.rows.length === 0) return;

  const notifValues = users.rows.map((u) => `(${u.id}, 'NEW_PUBLICATION', $1, $2, ${pubId})`).join(',');
  const notifResult = await pool.query(
    `INSERT INTO notification (user_id, type, title, body, publication_id)
     VALUES ${notifValues}
     RETURNING id, user_id`,
    [title, `Nouvelle publication : ${title}`]
  );

  if (notifResult.rows.length > 0) {
    const statusValues = notifResult.rows.map((n) => `(${n.user_id}, ${n.id})`).join(',');
    await pool.query(
      `INSERT INTO notification_status (user_id, notification_id) VALUES ${statusValues}
       ON CONFLICT (user_id, notification_id) DO NOTHING`
    );
  }
}

router.post('/', ...guard, upload.single('image'), async (req, res) => {
  const { title, content, category, is_published } = req.body;
  if (!title || !category) {
    return res.status(400).json({ error: 'title et category requis' });
  }
  if (!VALID_CATEGORIES.includes(category.toUpperCase())) {
    return res.status(400).json({ error: 'Catégorie invalide (IMMIGRATION, JOB, ETUDE)' });
  }
  const image_url = req.file
    ? `/uploads/${req.file.filename}`
    : (req.body.image_url || null);
  const published = is_published !== undefined ? is_published === 'true' || is_published === true : true;

  try {
    const result = await pool.query(
      `INSERT INTO publication (author_admin_id, title, content, image_url, category, is_published)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [req.auth.id, title, content || null, image_url, category.toUpperCase(), published]
    );
    const pub = result.rows[0];
    if (pub.is_published) {
      fanOutNotifications(pub.id, pub.title, req.auth.id).catch(console.error);
    }
    res.status(201).json(pub);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/', ...guard, async (req, res) => {
  const { page = 1, category } = req.query;
  const limit = 20;
  const offset = (parseInt(page) - 1) * limit;
  const conditions = [];
  const values = [];
  let idx = 1;

  if (category) {
    conditions.push(`category = $${idx++}`);
    values.push(category.toUpperCase());
  }
  const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';

  try {
    const countResult = await pool.query(`SELECT COUNT(*) FROM publication ${where}`, values);
    values.push(limit, offset);
    const result = await pool.query(
      `SELECT * FROM publication ${where} ORDER BY created_at DESC LIMIT $${idx} OFFSET $${idx + 1}`,
      values
    );
    res.json({ total: parseInt(countResult.rows[0].count), page: parseInt(page), limit, publications: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', ...guard, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM publication WHERE id = $1', [req.params.id]);
    if (!result.rows[0]) return res.status(404).json({ error: 'Publication introuvable' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/:id', ...guard, upload.single('image'), async (req, res) => {
  const { title, content, category, is_published } = req.body;
  const updates = [];
  const values = [];
  let idx = 1;

  if (title) { updates.push(`title = $${idx++}`); values.push(title); }
  if (content !== undefined) { updates.push(`content = $${idx++}`); values.push(content); }
  if (category) {
    if (!VALID_CATEGORIES.includes(category.toUpperCase())) {
      return res.status(400).json({ error: 'Catégorie invalide' });
    }
    updates.push(`category = $${idx++}`); values.push(category.toUpperCase());
  }
  if (is_published !== undefined) {
    updates.push(`is_published = $${idx++}`);
    values.push(is_published === 'true' || is_published === true);
  }
  if (req.file) { updates.push(`image_url = $${idx++}`); values.push(`/uploads/${req.file.filename}`); }
  else if (req.body.image_url !== undefined) { updates.push(`image_url = $${idx++}`); values.push(req.body.image_url); }

  if (updates.length === 0) return res.status(400).json({ error: 'Aucun champ à modifier' });
  updates.push(`updated_at = now()`);
  values.push(req.params.id);

  try {
    const result = await pool.query(
      `UPDATE publication SET ${updates.join(', ')} WHERE id = $${idx} RETURNING *`,
      values
    );
    if (!result.rows[0]) return res.status(404).json({ error: 'Publication introuvable' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', ...guard, async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM publication WHERE id = $1 RETURNING id, title', [req.params.id]);
    if (!result.rows[0]) return res.status(404).json({ error: 'Publication introuvable' });
    res.json({ message: 'Publication supprimée', publication: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
