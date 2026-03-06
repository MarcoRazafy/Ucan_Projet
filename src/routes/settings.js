const express = require('express');
const pool = require('../config/db');
const { authRequired, userOnly, accountActiveRequired, subscriptionRequired } = require('../middleware/auth');

const router = express.Router();

router.get('/', authRequired, userOnly, accountActiveRequired, subscriptionRequired, async (_req, res) => {
  try {
    const result = await pool.query('SELECT key, value FROM platform_settings');
    const settings = {};
    result.rows.forEach((r) => { settings[r.key] = r.value; });
    res.json(settings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
