const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const { generateToken, authRequired, userOnly } = require('../middleware/auth');
const { sendRegisterWelcomeEmail } = require('../../services/emailService');

const router = express.Router();

async function suspendIfExpired(userId) {
  await pool.query(
    `UPDATE app_user
     SET status = 'SUSPENDED',
         subscription_expires_at = NULL,
         updated_at = now()
     WHERE id = $1`,
    [userId]
  );
}

router.post('/register', async (req, res) => {
  const { name, email, password, country } = req.body;

  if (!name || !email || !password || !country) {
    return res.status(400).json({ error: 'Tous les champs sont requis' });
  }

  if (String(password).length < 6) {
    return res.status(400).json({ error: 'Le mot de passe doit contenir au moins 6 caractères' });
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
      `INSERT INTO app_user (
        name,
        email,
        password_hash,
        country,
        status,
        activated_at,
        subscription_expires_at,
        updated_at
      )
      VALUES (
        $1,
        $2,
        $3,
        $4,
        'ACTIVE',
        now(),
        now() + INTERVAL '1 day',
        now()
      )
      RETURNING id, name, email, country, status, activated_at, subscription_expires_at, created_at`,
      [name, email, hash, country]
    );

    const newUser = result.rows[0];

    try {
      await sendRegisterWelcomeEmail(newUser);
    } catch (emailError) {
      console.error("Erreur d'envoi de l'email d'inscription :", emailError);
    }

    return res.status(201).json({
      message: "Inscription réussie. Votre compte est activé pour 1 jour.",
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

    if (
      user.status === 'ACTIVE' &&
      user.subscription_expires_at &&
      new Date(user.subscription_expires_at) < new Date()
    ) {
      await suspendIfExpired(user.id);

      return res.status(403).json({
        error: 'Compte expiré. Veuillez contacter l’administrateur.',
      });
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
      `SELECT id, name, email, country, status, activated_at, subscription_expires_at, created_at
       FROM app_user
       WHERE id = $1`,
      [req.auth.id]
    );

    const user = result.rows[0];

    if (!user) {
      return res.status(404).json({ error: 'Utilisateur introuvable' });
    }

    if (user.status === 'SUSPENDED') {
      return res.status(403).json({ error: 'Compte suspendu' });
    }

    if (
      user.status === 'ACTIVE' &&
      user.subscription_expires_at &&
      new Date(user.subscription_expires_at) < new Date()
    ) {
      await suspendIfExpired(user.id);

      return res.status(403).json({
        error: 'Compte expiré. Veuillez contacter l’administrateur.',
      });
    }

    return res.json(user);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;