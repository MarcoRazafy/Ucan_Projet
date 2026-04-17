const jwt = require('jsonwebtoken');
const pool = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'ucan_jwt_secret_change_in_production_2026';

async function authRequired(req, res, next) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token manquant' });
  }

  const token = header.split(' ')[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET);

    // Cas admin : on garde la logique simple
    if (decoded.role === 'admin') {
      req.auth = decoded;
      return next();
    }

    // Cas utilisateur : on re-vérifie TOUJOURS en base
    if (decoded.role === 'user') {
      const result = await pool.query(
        `SELECT id, email, status, subscription_expires_at
         FROM app_user
         WHERE id = $1 AND status != 'DELETED'`,
        [decoded.id]
      );

      const user = result.rows[0];

      if (!user) {
        return res.status(401).json({ error: 'Utilisateur introuvable' });
      }

      // Si compte non actif => accès refusé immédiatement
      if (user.status !== 'ACTIVE') {
        return res.status(403).json({ error: 'Compte désactivé' });
      }

      // Vérification expiration abonnement
      if (
        user.subscription_expires_at &&
        new Date(user.subscription_expires_at) < new Date()
      ) {
        await pool.query(
          `UPDATE app_user
           SET status = 'SUSPENDED',
               subscription_expires_at = NULL,
               updated_at = now()
           WHERE id = $1`,
          [user.id]
        );

        return res.status(403).json({ error: 'Compte expiré' });
      }

      req.auth = {
        id: user.id,
        email: user.email,
        role: 'user',
        status: user.status,
        subscription_expires_at: user.subscription_expires_at,
      };

      return next();
    }

    return res.status(403).json({ error: 'Rôle invalide' });
  } catch (err) {
    return res.status(401).json({ error: 'Token invalide ou expiré' });
  }
}

function adminOnly(req, res, next) {
  if (!req.auth || req.auth.role !== 'admin') {
    return res.status(403).json({ error: "Accès réservé à l'admin" });
  }
  next();
}

function userOnly(req, res, next) {
  if (!req.auth || req.auth.role !== 'user') {
    return res.status(403).json({ error: 'Accès réservé aux utilisateurs' });
  }
  next();
}

function accountActiveRequired(req, res, next) {
  if (!req.auth || req.auth.status !== 'ACTIVE') {
    return res.status(403).json({ error: 'Compte non actif' });
  }
  next();
}

function subscriptionRequired(req, res, next) {
  const expires = req.auth?.subscription_expires_at;

  if (!expires || new Date(expires) < new Date()) {
    return res.status(403).json({ error: 'Abonnement expiré ou inexistant' });
  }

  next();
}

function generateToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

module.exports = {
  authRequired,
  adminOnly,
  userOnly,
  accountActiveRequired,
  subscriptionRequired,
  generateToken,
};