const express = require('express');
const pool = require('../config/db');
const { authRequired, userOnly, accountActiveRequired, subscriptionRequired } = require('../middleware/auth');

const router = express.Router();
const guard = [authRequired, userOnly, accountActiveRequired, subscriptionRequired];

router.get('/', ...guard, async (req, res) => {
  const { page = 1, category } = req.query;
  const limit = 20;
  const offset = (parseInt(page) - 1) * limit;
  const conditions = ['is_published = true'];
  const values = [];
  let idx = 1;

  if (category) {
    conditions.push(`category = $${idx++}`);
    values.push(category.toUpperCase());
  }
  const where = 'WHERE ' + conditions.join(' AND ');

  try {
    const countResult = await pool.query(`SELECT COUNT(*) FROM publication ${where}`, values);
    values.push(limit, offset);
    const result = await pool.query(
      `SELECT id, title, content, image_url, category, created_at FROM publication
       ${where} ORDER BY created_at DESC LIMIT $${idx} OFFSET $${idx + 1}`,
      values
    );
    res.json({ total: parseInt(countResult.rows[0].count), page: parseInt(page), limit, publications: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', ...guard, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, title, content, image_url, category, created_at FROM publication WHERE id = $1 AND is_published = true',
      [req.params.id]
    );
    if (!result.rows[0]) return res.status(404).json({ error: 'Publication introuvable' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
