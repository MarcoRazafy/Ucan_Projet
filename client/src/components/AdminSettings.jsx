import { useState, useEffect } from 'react';
import { api } from '../api';

export default function AdminSettings({ adminToken, onResponse }) {
  const [form, setForm] = useState({ webinar_link: '', consultation_link: '' });
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!adminToken) return;
    api.get('/admin/settings', 'admin').then((r) => {
      onResponse({ ...r, method: 'GET', path: '/api/admin/settings' });
      if (r.ok) setForm({ webinar_link: r.data.webinar_link || '', consultation_link: r.data.consultation_link || '' });
    });
  }, [adminToken, onResponse]);

  async function handleSave(e) {
    e.preventDefault(); setError('');
    const r = await api.patch('/admin/settings', form, 'admin');
    onResponse({ ...r, method: 'PATCH', path: '/api/admin/settings' });
    if (r.ok) { setSaved(true); setTimeout(() => setSaved(false), 2500); }
    else setError(r.data?.error || 'Erreur de sauvegarde');
  }

  if (!adminToken) return <div className="alert alert-warn">Connectez-vous en tant qu'admin pour accéder aux paramètres.</div>;

  return (
    <div>
      <div className="page-title">Paramètres</div>
      <div className="page-subtitle">Configuration de la plateforme UCAN</div>

      <div className="panel">
        <div className="panel-title">Liens de la plateforme</div>
        {saved && <div className="alert alert-success">✓ Paramètres sauvegardés !</div>}
        {error && <div className="alert alert-error">⚠ {error}</div>}
        <form onSubmit={handleSave}>
          <div className="settings-row">
            <span className="sr-label">Lien Webinaire</span>
            <div className="field" style={{ flex: 1 }}>
              <input
                value={form.webinar_link}
                onChange={(e) => setForm((f) => ({ ...f, webinar_link: e.target.value }))}
                placeholder="https://zoom.us/..."
              />
            </div>
          </div>
          <div className="settings-row">
            <span className="sr-label">Lien Consultation</span>
            <div className="field" style={{ flex: 1 }}>
              <input
                value={form.consultation_link}
                onChange={(e) => setForm((f) => ({ ...f, consultation_link: e.target.value }))}
                placeholder="https://calendly.com/..."
              />
            </div>
          </div>
          <div className="btn-group" style={{ marginTop: 20 }}>
            <button type="submit" className="btn btn-primary">Sauvegarder les paramètres</button>
          </div>
        </form>
      </div>
    </div>
  );
}
