import { useState } from 'react';
import { api, setToken, clearToken } from '../api';

export default function AdminAuth({ onLogin, onLogout, token, onResponse, dashboard }) {
  const [form, setForm] = useState({ admin_name: 'uadmin', password: 'ucan2026*' });
  const [accForm, setAccForm] = useState({ admin_name: '', email: '', current_password: '', new_password: '' });
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [showAccount, setShowAccount] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const setAcc = (k) => (e) => setAccForm((f) => ({ ...f, [k]: e.target.value }));

  async function handleLogin(e) {
    e.preventDefault();
    setLoading(true); setError('');
    const r = await api.post('/admin/auth/login', form);
    onResponse({ ...r, method: 'POST', path: '/api/admin/auth/login' });
    if (r.ok) { setToken('admin', r.data.token); onLogin(r.data.token, r.data.admin); }
    else setError(r.data?.error || 'Identifiants incorrects');
    setLoading(false);
  }

  async function handleLogout() {
    await api.post('/admin/auth/logout', {}, 'admin');
    clearToken('admin'); onLogout();
  }

  async function handleUpdateAccount(e) {
    e.preventDefault(); setError('');
    const body = {};
    if (accForm.admin_name) body.admin_name = accForm.admin_name;
    if (accForm.email) body.email = accForm.email;
    if (accForm.new_password) { body.current_password = accForm.current_password; body.new_password = accForm.new_password; }
    const r = await api.patch('/admin/auth/account', body, 'admin');
    onResponse({ ...r, method: 'PATCH', path: '/api/admin/auth/account' });
    if (r.ok) { setSaved(true); setTimeout(() => setSaved(false), 2500); }
    else setError(r.data?.error || 'Erreur mise à jour');
  }

  if (!token) {
    return (
      <div className="login-page">
        <div className="login-card">
          <div className="login-logo">
            <div className="login-logo-icon">U</div>
            <h1>U<span>can</span></h1>
            <p>Panneau d'administration</p>
          </div>
          <div className="login-title">Connexion Admin</div>
          <div className="login-sub">Entrez vos identifiants pour accéder au tableau de bord</div>
          {error && <div className="alert alert-error">⚠ {error}</div>}
          <form onSubmit={handleLogin}>
            <div className="form-grid col1">
              <div className="field">
                <label>Nom d'utilisateur</label>
                <input value={form.admin_name} onChange={set('admin_name')} required placeholder="uadmin" />
              </div>
              <div className="field">
                <label>Mot de passe</label>
                <input type="password" value={form.password} onChange={set('password')} required placeholder="••••••••" />
              </div>
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '11px 18px', marginTop: 4 }} disabled={loading}>
              {loading && <span className="spinner" />}
              Se connecter
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (dashboard && !showAccount) {
    return (
      <div>
        {dashboard}
        <div style={{ marginTop: 16 }}>
          <button className="btn btn-secondary btn-sm" onClick={() => setShowAccount(true)}>
            Modifier le compte admin
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      {showAccount && (
        <button className="btn btn-secondary btn-sm" style={{ marginBottom: 16 }} onClick={() => setShowAccount(false)}>
          ← Retour au tableau de bord
        </button>
      )}
      <div className="panel">
        <div className="panel-title">Modifier le compte admin</div>
        {error && <div className="alert alert-error">⚠ {error}</div>}
        {saved && <div className="alert alert-success">Compte mis à jour !</div>}
        <form onSubmit={handleUpdateAccount}>
          <div className="form-grid col2">
            <div className="field">
              <label>Nouveau nom d'utilisateur</label>
              <input value={accForm.admin_name} onChange={setAcc('admin_name')} placeholder="Laisser vide pour ne pas changer" />
            </div>
            <div className="field">
              <label>Nouvel email</label>
              <input type="email" value={accForm.email} onChange={setAcc('email')} placeholder="Laisser vide pour ne pas changer" />
            </div>
            <div className="field">
              <label>Mot de passe actuel</label>
              <input type="password" value={accForm.current_password} onChange={setAcc('current_password')} />
            </div>
            <div className="field">
              <label>Nouveau mot de passe</label>
              <input type="password" value={accForm.new_password} onChange={setAcc('new_password')} />
            </div>
          </div>
          <div className="btn-group">
            <button type="submit" className="btn btn-primary">Mettre à jour</button>
            <button type="button" className="btn btn-danger btn-sm" onClick={handleLogout}>Se déconnecter</button>
          </div>
        </form>
      </div>
    </div>
  );
}
