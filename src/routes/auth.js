const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const { generateToken, authRequired, userOnly } = require('../middleware/auth');

const router = express.Router();

router.post('/register', async (req, res) => {
  const { name, email, password, country } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email et mot de passe requis' });
  }

  try {
    const exists = await pool.query(
      'SELECT id FROM app_user WHERE email = $1',
      [email]
    );

    if (exists.rows.length > 0) {
      return res.status(409).json({ error: 'Email déjà utilisé' });
    }

    const hash = await bcrypt.hash(password, 10);

    const result = await pool.query(
      `INSERT INTO app_user (name, email, password_hash, country, status)
       VALUES ($1, $2, $3, $4, 'PENDING')
       RETURNING id, name, email, country, status, created_at`,
      [name || null, email, hash, country || null]
    );

    const newUser = result.rows[0];

    try {
      if (process.env.N8N_REGISTER_WEBHOOK_URL) {
        await fetch(process.env.N8N_REGISTER_WEBHOOK_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            event: 'user_registered',
            source: 'ucan_platform',
            user: {
              id: newUser.id,
              name: newUser.name,
              email: newUser.email,
              country: newUser.country,
              status: newUser.status,
              created_at: newUser.created_at,
            },
          }),
        });
      }
    } catch (n8nError) {
      console.error('Erreur webhook n8n après inscription :', n8nError.message);
    }

    return res.status(201).json({
      message: "Inscription réussie. En attente d'activation.",
      user: newUser,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email et mot de passe requis' });
  }

  try {
    const result = await pool.query(
      'SELECT * FROM app_user WHERE email = $1 AND status != $2',
      [email, 'DELETED']
    );

    const user = result.rows[0];

    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: 'Identifiants incorrects' });
    }

    if (user.status === 'PENDING') {
      return res.status(403).json({ error: "Compte en attente d'activation" });
    }

    if (user.status === 'SUSPENDED') {
      return res.status(403).json({ error: 'Compte suspendu' });
    }

    const token = generateToken({
      id: user.id,
      email: user.email,
      role: 'user',
      status: user.status,
      subscription_expires_at: user.subscription_expires_at,
    });

    return res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        country: user.country,
        status: user.status,
        subscription_expires_at: user.subscription_expires_at,
      },
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/logout', authRequired, userOnly, (_req, res) => {
  return res.json({ message: 'Déconnecté' });
});

router.get('/me', authRequired, userOnly, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name, email, country, status, activated_at, subscription_expires_at, created_at FROM app_user WHERE id = $1',
      [req.auth.id]
    );

    if (!result.rows[0]) {
      return res.status(404).json({ error: 'Utilisateur introuvable' });
    }

    return res.json(result.rows[0]);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;