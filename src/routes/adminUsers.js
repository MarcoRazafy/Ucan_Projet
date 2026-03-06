const express = require('express');
const pool = require('../config/db');
const { authRequired, adminOnly } = require('../middleware/auth');

const router = express.Router();
const guard = [authRequired, adminOnly];

router.get('/', ...guard, async (req, res) => {
  const { search = '', status = '', page = 1 } = req.query;
  const limit = 20;
  const offset = (parseInt(page) - 1) * limit;
  const conditions = ["status != 'DELETED'"];
  const values = [];
  let idx = 1;

  if (search) {
    conditions.push(`(name ILIKE $${idx} OR email ILIKE $${idx})`);
    values.push(`%${search}%`);
    idx++;
  }
  if (status) {
    conditions.push(`status = $${idx}`);
    values.push(status.toUpperCase());
    idx++;
  }

  const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';

  try {
    const countResult = await pool.query(`SELECT COUNT(*) FROM app_user ${where}`, values);
    const total = parseInt(countResult.rows[0].count);

    values.push(limit, offset);
    const result = await pool.query(
      `SELECT id, name, email, country, status, activated_at, subscription_expires_at, created_at
       FROM app_user ${where}
       ORDER BY created_at DESC
       LIMIT $${idx} OFFSET $${idx + 1}`,
      values
    );
    res.json({ total, page: parseInt(page), limit, users: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/stats', ...guard, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        COUNT(*) FILTER (WHERE status != 'DELETED') AS total_users,
        COUNT(*) FILTER (WHERE status = 'PENDING') AS users_pending,
        COUNT(*) FILTER (WHERE status = 'ACTIVE') AS users_active,
        COUNT(*) FILTER (WHERE status = 'SUSPENDED') AS users_suspended,
        COUNT(*) FILTER (WHERE status = 'ACTIVE' AND subscription_expires_at >= now()) AS subscriptions_active,
        COUNT(*) FILTER (WHERE status = 'ACTIVE' AND subscription_expires_at < now()) AS subscriptions_expired
      FROM app_user
    `);
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', ...guard, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name, email, country, status, activated_at, subscription_expires_at, created_at FROM app_user WHERE id = $1',
      [req.params.id]
    );
    if (!result.rows[0]) return res.status(404).json({ error: 'Utilisateur introuvable' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/:id/activate', ...guard, async (req, res) => {
  try {
    const result = await pool.query(
      `UPDATE app_user
       SET status = 'ACTIVE', activated_at = now(), subscription_expires_at = now() + INTERVAL '30 days', updated_at = now()
       WHERE id = $1 AND status != 'DELETED'
       RETURNING id, name, email, status, activated_at, subscription_expires_at`,
      [req.params.id]
    );
    if (!result.rows[0]) return res.status(404).json({ error: 'Utilisateur introuvable' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/:id/suspend', ...guard, async (req, res) => {
  try {
    const result = await pool.query(
      `UPDATE app_user SET status = 'SUSPENDED', updated_at = now()
       WHERE id = $1 AND status != 'DELETED'
       RETURNING id, name, email, status`,
      [req.params.id]
    );
    if (!result.rows[0]) return res.status(404).json({ error: 'Utilisateur introuvable' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/:id/reactivate', ...guard, async (req, res) => {
  try {
    const result = await pool.query(
      `UPDATE app_user SET status = 'ACTIVE', updated_at = now()
       WHERE id = $1 AND status != 'DELETED'
       RETURNING id, name, email, status, subscription_expires_at`,
      [req.params.id]
    );
    if (!result.rows[0]) return res.status(404).json({ error: 'Utilisateur introuvable' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', ...guard, async (req, res) => {
  try {
    const result = await pool.query(
      `UPDATE app_user SET status = 'DELETED', updated_at = now()
       WHERE id = $1 AND status != 'DELETED'
       RETURNING id, name, email, status`,
      [req.params.id]
    );
    if (!result.rows[0]) return res.status(404).json({ error: 'Utilisateur introuvable' });
    res.json({ message: 'Utilisateur supprimé (soft delete)', user: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
