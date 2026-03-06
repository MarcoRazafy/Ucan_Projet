const express = require('express');
const pool = require('../config/db');
const { authRequired, adminOnly } = require('../middleware/auth');

const router = express.Router();
const guard = [authRequired, adminOnly];

router.get('/', ...guard, async (_req, res) => {
  try {
    const result = await pool.query('SELECT key, value FROM platform_settings');
    const settings = {};
    result.rows.forEach((r) => { settings[r.key] = r.value; });
    res.json(settings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/', ...guard, async (req, res) => {
  const { webinar_link, consultation_link } = req.body;
  try {
    if (webinar_link !== undefined) {
      await pool.query(
        `INSERT INTO platform_settings (key, value, updated_at) VALUES ('webinar_link', $1, now())
         ON CONFLICT (key) DO UPDATE SET value = $1, updated_at = now()`,
        [webinar_link]
      );
    }
    if (consultation_link !== undefined) {
      await pool.query(
        `INSERT INTO platform_settings (key, value, updated_at) VALUES ('consultation_link', $1, now())
         ON CONFLICT (key) DO UPDATE SET value = $1, updated_at = now()`,
        [consultation_link]
      );
    }
    const result = await pool.query('SELECT key, value FROM platform_settings');
    const settings = {};
    result.rows.forEach((r) => { settings[r.key] = r.value; });
    res.json(settings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
