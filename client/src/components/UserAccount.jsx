import { useState } from 'react';
import { api } from '../api';

export default function UserAccount({ userToken, userInfo, onResponse }) {
  const [form, setForm] = useState({ name: userInfo?.name || '', country: userInfo?.country || '', current_password: '', new_password: '' });
  const [settings, setSettings] = useState(null);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function updateAccount(e) {
    e.preventDefault(); setError('');
    const body = {};
    if (form.name) body.name = form.name;
    if (form.country) body.country = form.country;
    if (form.new_password) { body.current_password = form.current_password; body.new_password = form.new_password; }
    const r = await api.patch('/user/account', body, 'user');
    onResponse({ ...r, method: 'PATCH', path: '/api/user/account' });
    if (r.ok) { setSaved(true); setTimeout(() => setSaved(false), 2500); setForm((f) => ({ ...f, current_password: '', new_password: '' })); }
    else setError(r.data?.error || 'Erreur de mise à jour');
  }

  async function loadSettings() {
    const r = await api.get('/settings', 'user');
    onResponse({ ...r, method: 'GET', path: '/api/settings' });
    if (r.ok) setSettings(r.data);
    else setError(r.data?.error || 'Accès refusé');
  }

  if (!userToken) return <div className="alert alert-warn">Connectez-vous pour accéder à votre compte.</div>;

  return (
    <div>
      <div className="page-title">Mon Compte</div>
      <div className="page-subtitle">Gérez vos informations personnelles et préférences</div>

      <div className="panel">
        <div className="panel-title">Informations personnelles</div>
        {saved && <div className="alert alert-success">✓ Profil mis à jour !</div>}
        {error && <div className="alert alert-error">⚠ {error}</div>}
        <form onSubmit={updateAccount}>
          <div className="form-grid col2">
            <div className="field">
              <label>Nom complet</label>
              <input value={form.name} onChange={set('name')} placeholder="Jean Dupont" />
            </div>
            <div className="field">
              <label>Pays</label>
              <input value={form.country} onChange={set('country')} placeholder="Ex: Madagascar" />
            </div>
          </div>
          <div style={{ paddingTop: 16, marginTop: 4, borderTop: '1px solid var(--gray-200)', marginBottom: 16 }}>
            <div style={{ fontSize: 12, color: 'var(--gray-500)', marginBottom: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.4px' }}>
              Changer le mot de passe (optionnel)
            </div>
            <div className="form-grid col2">
              <div className="field">
                <label>Mot de passe actuel</label>
                <input type="password" value={form.current_password} onChange={set('current_password')} placeholder="••••••••" />
              </div>
              <div className="field">
                <label>Nouveau mot de passe</label>
                <input type="password" value={form.new_password} onChange={set('new_password')} placeholder="••••••••" />
              </div>
            </div>
          </div>
          <button type="submit" className="btn btn-primary">Sauvegarder les modifications</button>
        </form>
      </div>

      <div className="panel">
        <div className="panel-title">Liens de la plateforme</div>
        <div style={{ marginBottom: 14 }}>
          <button className="btn btn-secondary" onClick={loadSettings}>Charger les liens disponibles</button>
        </div>
        {settings && (
          <div>
            <div className="settings-row">
              <span className="sr-label">Lien Webinaire</span>
              <div>
                {settings.webinar_link
                  ? <a href={settings.webinar_link} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm" style={{ textDecoration: 'none' }}>Rejoindre le webinaire</a>
                  : <span style={{ color: 'var(--gray-500)', fontSize: 13 }}>Non disponible</span>
                }
              </div>
            </div>
            <div className="settings-row">
              <span className="sr-label">Lien Consultation</span>
              <div>
                {settings.consultation_link
                  ? <a href={settings.consultation_link} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm" style={{ textDecoration: 'none' }}>Prendre rendez-vous</a>
                  : <span style={{ color: 'var(--gray-500)', fontSize: 13 }}>Non disponible</span>
                }
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
