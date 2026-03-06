const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const { authRequired, userOnly } = require('../middleware/auth');

const router = express.Router();
const guard = [authRequired, userOnly];

router.patch('/', ...guard, async (req, res) => {
  const { name, country, current_password, new_password } = req.body;
  const updates = [];
  const values = [];
  let idx = 1;

  try {
    if (new_password) {
      if (!current_password) return res.status(400).json({ error: 'Mot de passe actuel requis' });
      const result = await pool.query('SELECT password_hash FROM app_user WHERE id = $1', [req.auth.id]);
      const user = result.rows[0];
      if (!user || !(await bcrypt.compare(current_password, user.password_hash))) {
        return res.status(401).json({ error: 'Mot de passe actuel incorrect' });
      }
      const hash = await bcrypt.hash(new_password, 10);
      updates.push(`password_hash = $${idx++}`);
      values.push(hash);
    }

    if (name !== undefined) { updates.push(`name = $${idx++}`); values.push(name); }
    if (country !== undefined) { updates.push(`country = $${idx++}`); values.push(country); }

    if (updates.length === 0) return res.status(400).json({ error: 'Aucun champ à modifier' });

    updates.push(`updated_at = now()`);
    values.push(req.auth.id);

    const result = await pool.query(
      `UPDATE app_user SET ${updates.join(', ')} WHERE id = $${idx}
       RETURNING id, name, email, country, status, subscription_expires_at`,
      values
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
