import { useState } from 'react';
import { api } from '../api';

export default function UserAccount({ userToken }) {
  const [form, setForm] = useState({ name: '', country: '', current_password: '', new_password: '' });
  const [settings, setSettings] = useState(null);
  const [result, setResult] = useState('');

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function updateAccount(e) {
    e.preventDefault();
    try {
      const body = {};
      if (form.name) body.name = form.name;
      if (form.country) body.country = form.country;
      if (form.new_password) {
        body.current_password = form.current_password;
        body.new_password = form.new_password;
      }
      const data = await api.patch('/user/account', body, 'user');
      setResult('Mis à jour: ' + JSON.stringify(data));
    } catch (err) {
      setResult('ERREUR: ' + err.message);
    }
  }

  async function loadSettings() {
    try {
      const data = await api.get('/settings', 'user');
      setSettings(data);
    } catch (err) {
      setResult('ERREUR: ' + err.message);
    }
  }

  if (!userToken) return <p><em>Connectez-vous en tant qu'utilisateur pour accéder.</em></p>;

  return (
    <div>
      <h2>Mon Compte (Utilisateur)</h2>
      <form onSubmit={updateAccount}>
        <div><label>Nom: <input value={form.name} onChange={set('name')} /></label></div>
        <div><label>Pays: <input value={form.country} onChange={set('country')} /></label></div>
        <div><label>Mot de passe actuel: <input type="password" value={form.current_password} onChange={set('current_password')} /></label></div>
        <div><label>Nouveau mot de passe: <input type="password" value={form.new_password} onChange={set('new_password')} /></label></div>
        <button type="submit">PATCH /user/account</button>
      </form>
      <hr />
      <h3>Paramètres plateforme</h3>
      <button onClick={loadSettings}>GET /settings</button>
      {settings && <pre>{JSON.stringify(settings, null, 2)}</pre>}
      {result && <pre>{result}</pre>}
    </div>
  );
}
