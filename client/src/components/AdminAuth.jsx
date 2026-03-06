import { useState } from 'react';
import { api, setToken, clearToken } from '../api';

export default function AdminAuth({ onLogin, onLogout, token }) {
  const [form, setForm] = useState({ admin_name: '', password: '' });
  const [accountForm, setAccountForm] = useState({ admin_name: '', email: '', current_password: '', new_password: '' });
  const [result, setResult] = useState('');

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const setAcc = (k) => (e) => setAccountForm({ ...accountForm, [k]: e.target.value });

  async function handleLogin(e) {
    e.preventDefault();
    setResult('...');
    try {
      const data = await api.post('/admin/auth/login', form);
      setToken('admin', data.token);
      onLogin(data.token, data.admin);
      setResult('OK: ' + JSON.stringify(data.admin));
    } catch (err) {
      setResult('ERREUR: ' + err.message);
    }
  }

  async function handleMe() {
    try {
      const data = await api.get('/admin/auth/me', 'admin');
      setResult('ME: ' + JSON.stringify(data));
    } catch (err) {
      setResult('ERREUR: ' + err.message);
    }
  }

  async function handleLogout() {
    try {
      await api.post('/admin/auth/logout', {}, 'admin');
      clearToken('admin');
      onLogout();
      setResult('Déconnecté');
    } catch (err) {
      setResult('ERREUR: ' + err.message);
    }
  }

  async function handleUpdateAccount(e) {
    e.preventDefault();
    try {
      const body = {};
      if (accountForm.admin_name) body.admin_name = accountForm.admin_name;
      if (accountForm.email) body.email = accountForm.email;
      if (accountForm.new_password) {
        body.current_password = accountForm.current_password;
        body.new_password = accountForm.new_password;
      }
      const data = await api.patch('/admin/auth/account', body, 'admin');
      setResult('Compte mis à jour: ' + JSON.stringify(data));
    } catch (err) {
      setResult('ERREUR: ' + err.message);
    }
  }

  return (
    <div>
      <h2>Auth Admin</h2>
      <form onSubmit={handleLogin}>
        <div><label>admin_name: <input value={form.admin_name} onChange={set('admin_name')} /></label></div>
        <div><label>Mot de passe: <input type="password" value={form.password} onChange={set('password')} /></label></div>
        <button type="submit">Login Admin</button>
      </form>
      {token && (
        <>
          <br />
          <button onClick={handleMe}>GET /admin/auth/me</button>{' '}
          <button onClick={handleLogout}>Logout Admin</button>
          <hr />
          <h3>Modifier compte admin</h3>
          <form onSubmit={handleUpdateAccount}>
            <div><label>Nouveau admin_name: <input value={accountForm.admin_name} onChange={setAcc('admin_name')} /></label></div>
            <div><label>Nouvel email: <input value={accountForm.email} onChange={setAcc('email')} /></label></div>
            <div><label>Mot de passe actuel: <input type="password" value={accountForm.current_password} onChange={setAcc('current_password')} /></label></div>
            <div><label>Nouveau mot de passe: <input type="password" value={accountForm.new_password} onChange={setAcc('new_password')} /></label></div>
            <button type="submit">Mettre à jour</button>
          </form>
        </>
      )}
      <pre>{result}</pre>
    </div>
  );
}
