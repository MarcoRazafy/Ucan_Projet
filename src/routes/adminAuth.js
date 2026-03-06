const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const { generateToken, authRequired, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.post('/login', async (req, res) => {
  const { admin_name, password } = req.body;
  if (!admin_name || !password) {
    return res.status(400).json({ error: 'admin_name et password requis' });
  }
  try {
    const result = await pool.query('SELECT * FROM admin WHERE admin_name = $1', [admin_name]);
    const admin = result.rows[0];
    if (!admin || !(await bcrypt.compare(password, admin.password_hash))) {
      return res.status(401).json({ error: 'Identifiants incorrects' });  
    }
    const token = generateToken({ id: admin.id, admin_name: admin.admin_name, role: 'admin' });
    res.json({
      token,
      admin: { id: admin.id, admin_name: admin.admin_name, email: admin.email },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/logout', authRequired, adminOnly, (_req, res) => {
  res.json({ message: 'Déconnecté' });
});

router.get('/me', authRequired, adminOnly, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, admin_name, email, created_at FROM admin WHERE id = $1',
      [req.auth.id]
    );
    if (!result.rows[0]) return res.status(404).json({ error: 'Admin introuvable' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/account', authRequired, adminOnly, async (req, res) => {
  const { admin_name, email, current_password, new_password } = req.body;
  try {
    const result = await pool.query('SELECT * FROM admin WHERE id = $1', [req.auth.id]);
    const admin = result.rows[0];
    if (!admin) return res.status(404).json({ error: 'Admin introuvable' });

    const updates = [];
    const values = [];
    let idx = 1;

    if (admin_name) { updates.push(`admin_name = $${idx++}`); values.push(admin_name); }
    if (email !== undefined) { updates.push(`email = $${idx++}`); values.push(email); }

    if (new_password) {
      if (!current_password) return res.status(400).json({ error: 'Mot de passe actuel requis' });
      if (!(await bcrypt.compare(current_password, admin.password_hash))) {
        return res.status(401).json({ error: 'Mot de passe actuel incorrect' });
      }
      const hash = await bcrypt.hash(new_password, 10);
      updates.push(`password_hash = $${idx++}`);
      values.push(hash);
    }

    if (updates.length === 0) return res.status(400).json({ error: 'Aucun champ à modifier' });

    updates.push(`updated_at = now()`);
    values.push(req.auth.id);
    const updated = await pool.query(
      `UPDATE admin SET ${updates.join(', ')} WHERE id = $${idx} RETURNING id, admin_name, email`,
      values
    );
    res.json(updated.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
