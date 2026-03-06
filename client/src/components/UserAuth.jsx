import { useState } from 'react';
import { api, setToken, clearToken } from '../api';

export default function UserAuth({ onLogin, onLogout, token, userInfo, onResponse, dashboard }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', country: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true); setError(''); setSuccess('');
    if (mode === 'login') {
      const r = await api.post('/auth/login', { email: form.email, password: form.password });
      onResponse({ ...r, method: 'POST', path: '/api/auth/login' });
      if (r.ok) { setToken('user', r.data.token); onLogin(r.data.token, r.data.user); }
      else setError(r.data?.error || 'Identifiants incorrects');
    } else {
      const r = await api.post('/auth/register', form);
      onResponse({ ...r, method: 'POST', path: '/api/auth/register' });
      if (r.ok) { setSuccess('Compte créé ! Connectez-vous maintenant.'); setMode('login'); setForm((f) => ({ ...f, password: '' })); }
      else setError(r.data?.error || "Erreur lors de l'inscription");
    }
    setLoading(false);
  }

  async function handleLogout() {
    await api.post('/auth/logout', {}, 'user');
    clearToken('user'); onLogout();
  }

  if (token && dashboard) {
    return dashboard;
  }

  if (token) {
    return (
      <div className="panel">
        <div className="panel-title">Session Utilisateur Active</div>
        {userInfo && (
          <div style={{ marginBottom: 14, padding: '10px 14px', background: 'var(--gray-50)', borderRadius: 8, fontSize: 13 }}>
            <strong>{userInfo.name}</strong> &nbsp;·&nbsp; {userInfo.email} &nbsp;·&nbsp;
            <span className={`badge badge-${userInfo.status?.toLowerCase()}`}>{userInfo.status}</span>
          </div>
        )}
        {userInfo?.status === 'PENDING' && (
          <div className="alert alert-warn">
            Votre compte est en attente d'activation par un administrateur.
          </div>
        )}
        <button className="btn btn-danger btn-sm" onClick={handleLogout}>Se déconnecter</button>
      </div>
    );
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <div className="login-logo-icon">U</div>
          <h1>U<span>can</span></h1>
          <p>Make it happen</p>
        </div>

        <div className="tabs" style={{ marginBottom: 20 }}>
          <button className={`tab-btn ${mode === 'login' ? 'active' : ''}`} onClick={() => { setMode('login'); setError(''); setSuccess(''); }}>
            Connexion
          </button>
          <button className={`tab-btn ${mode === 'register' ? 'active' : ''}`} onClick={() => { setMode('register'); setError(''); setSuccess(''); }}>
            Inscription
          </button>
        </div>

        <div className="login-title">{mode === 'login' ? 'Bon retour !' : 'Créer un compte'}</div>
        <div className="login-sub">
          {mode === 'login' ? 'Connectez-vous à votre espace membre' : 'Rejoignez la communauté UCAN'}
        </div>

        {error && <div className="alert alert-error">⚠ {error}</div>}
        {success && <div className="alert alert-success">✓ {success}</div>}

        <form onSubmit={handleSubmit}>
          {mode === 'register' && (
            <div className="form-grid col2">
              <div className="field">
                <label>Nom complet</label>
                <input value={form.name} onChange={set('name')} required placeholder="Jean Dupont" />
              </div>
              <div className="field">
                <label>Pays</label>
                <input value={form.country} onChange={set('country')} placeholder="Ex: Madagascar" />
              </div>
            </div>
          )}
          <div className="form-grid col1">
            <div className="field">
              <label>Email</label>
              <input type="email" value={form.email} onChange={set('email')} required placeholder="email@exemple.com" />
            </div>
            <div className="field">
              <label>Mot de passe</label>
              <input type="password" value={form.password} onChange={set('password')} required placeholder="••••••••" />
            </div>
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '11px 18px', marginTop: 4 }} disabled={loading}>
            {loading && <span className="spinner" />}
            {mode === 'login' ? 'Se connecter' : "S'inscrire"}
          </button>
        </form>
      </div>
    </div>
  );
}
