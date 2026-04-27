const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const { generateToken, authRequired, userOnly } = require('../middleware/auth');
const { sendRegisterWelcomeEmail } = require('../../services/emailService');
const { OAuth2Client } = require('google-auth-library');
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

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
        'PENDING',
        NULL,
        NULL,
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
      message: "Inscription réussie. Votre compte est en attente d’activation par l’administrateur.",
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

    if (!user || !user.password_hash || !(await bcrypt.compare(password, user.password_hash))) {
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


async function verifyGoogleCredential(credential) {
  const ticket = await googleClient.verifyIdToken({
    idToken: credential,
    audience: process.env.GOOGLE_CLIENT_ID,
  });

  const payload = ticket.getPayload();

  const googleId = payload.sub;
  const email = payload.email;
  const name = payload.name || email?.split('@')[0] || 'Utilisateur UCAN';

  if (!googleId || !email || !payload.email_verified) {
    throw new Error('Compte Google non vérifié');
  }

  return { googleId, email, name };
}

function buildUserResponse(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    // country: user.country,
    status: user.status,
    subscription_expires_at: user.subscription_expires_at,
  };
}

router.post('/google/register', async (req, res) => {
  const { credential } = req.body;

  if (!credential) {
    return res.status(400).json({ error: 'Token Google requis' });
  }

  try {
    const { googleId, email, name } = await verifyGoogleCredential(credential);

    const exists = await pool.query(
      `SELECT id FROM app_user WHERE email = $1 AND status != 'DELETED'`,
      [email]
    );

    if (exists.rows.length > 0) {
      return res.status(409).json({
        error: 'Un compte existe déjà avec cet email. Connectez-vous avec Google.',
      });
    }

    const result = await pool.query(
      `INSERT INTO app_user (
        name,
        email,
        password_hash,
        country,
        status,
        activated_at,
        subscription_expires_at,
        google_id,
        auth_provider,
        updated_at
      )
      VALUES (
        $1,
        $2,
        NULL,
        NULL,
        'ACTIVE',
        now(),
        now() + INTERVAL '1 day',
        $3,
        'GOOGLE',
        now()
      )
      RETURNING *`,
      [name, email, googleId]
    );

    const user = result.rows[0];

    try {
      await sendRegisterWelcomeEmail(user);
    } catch (emailError) {
      console.error("Erreur d'envoi de l'email d'inscription Google :", emailError);
    }

    const token = generateToken({
      id: user.id,
      email: user.email,
      role: 'user',
      status: user.status,
      subscription_expires_at: user.subscription_expires_at,
    });

    return res.status(201).json({
      token,
      user: buildUserResponse(user),
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/google/login', async (req, res) => {
  const { credential } = req.body;

  if (!credential) {
    return res.status(400).json({ error: 'Token Google requis' });
  }

  try {
    const { googleId, email } = await verifyGoogleCredential(credential);

    const result = await pool.query(
      `SELECT *
       FROM app_user
       WHERE email = $1
       AND status != 'DELETED'`,
      [email]
    );

    const user = result.rows[0];

    if (!user) {
      return res.status(403).json({
        error: "Aucun compte UCAN n'est lié à ce Google. Veuillez d'abord créer un compte dans l'inscription.",
      });
    }

    if (user.auth_provider !== 'GOOGLE' && !user.google_id) {
      return res.status(403).json({
        error: "Ce compte existe déjà avec email/mot de passe. Connectez-vous avec votre mot de passe.",
      });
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

    const updated = await pool.query(
      `UPDATE app_user
       SET google_id = COALESCE(google_id, $1),
           updated_at = now()
       WHERE id = $2
       RETURNING *`,
      [googleId, user.id]
    );

    const finalUser = updated.rows[0];

    const token = generateToken({
      id: finalUser.id,
      email: finalUser.email,
      role: 'user',
      status: finalUser.status,
      subscription_expires_at: finalUser.subscription_expires_at,
    });

    return res.json({
      token,
      user: buildUserResponse(finalUser),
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