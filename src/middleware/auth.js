const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'ucan_jwt_secret_change_in_production_2026';

function authRequired(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token manquant' });
  }
  const token = header.split(' ')[1];
  try {
    req.auth = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: 'Token invalide ou expiré' });
  }
}

function adminOnly(req, res, next) {
  if (!req.auth || req.auth.role !== 'admin') {
    return res.status(403).json({ error: 'Accès réservé à l\'admin' });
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
  if (req.auth.status !== 'ACTIVE') {
    return res.status(403).json({ error: 'Compte non actif' });
  }
  next();
}

function subscriptionRequired(req, res, next) {
  const expires = req.auth.subscription_expires_at;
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
