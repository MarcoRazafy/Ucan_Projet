import { useState } from 'react';
import { api } from '../api';

export default function AdminSettings({ adminToken }) {
  const [settings, setSettings] = useState(null);
  const [form, setForm] = useState({ webinar_link: '', consultation_link: '' });
  const [result, setResult] = useState('');

  async function loadSettings() {
    try {
      const data = await api.get('/admin/settings', 'admin');
      setSettings(data);
      setForm({ webinar_link: data.webinar_link || '', consultation_link: data.consultation_link || '' });
      setResult('');
    } catch (err) {
      setResult('ERREUR: ' + err.message);
    }
  }

  async function updateSettings(e) {
    e.preventDefault();
    try {
      const data = await api.patch('/admin/settings', form, 'admin');
      setSettings(data);
      setResult('Mis à jour: ' + JSON.stringify(data));
    } catch (err) {
      setResult('ERREUR: ' + err.message);
    }
  }

  if (!adminToken) return <p><em>Connectez-vous en admin pour accéder.</em></p>;

  return (
    <div>
      <h2>Paramètres Plateforme (Admin)</h2>
      <button onClick={loadSettings}>GET /admin/settings</button>
      {settings && <pre>{JSON.stringify(settings, null, 2)}</pre>}
      <hr />
      <h3>Modifier les liens</h3>
      <form onSubmit={updateSettings}>
        <div><label>Lien Webinaire: <input value={form.webinar_link} onChange={(e) => setForm({ ...form, webinar_link: e.target.value })} size={60} /></label></div>
        <div><label>Lien Consultation: <input value={form.consultation_link} onChange={(e) => setForm({ ...form, consultation_link: e.target.value })} size={60} /></label></div>
        <button type="submit">PATCH /admin/settings</button>
      </form>
      {result && <pre>{result}</pre>}
    </div>
  );
}
