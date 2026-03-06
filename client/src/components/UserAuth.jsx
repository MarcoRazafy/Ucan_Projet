import { useState } from 'react';
import { api, setToken, clearToken } from '../api';

export default function UserAuth({ onLogin, onLogout, token }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', country: '' });
  const [result, setResult] = useState('');

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    setResult('...');
    try {
      if (mode === 'login') {
        const data = await api.post('/auth/login', { email: form.email, password: form.password });
        setToken('user', data.token);
        onLogin(data.token, data.user);
        setResult('OK: ' + JSON.stringify(data.user));
      } else {
        const data = await api.post('/auth/register', form);
        setResult('OK: ' + JSON.stringify(data));
      }
    } catch (err) {
      setResult('ERREUR: ' + err.message);
    }
  }

  async function handleMe() {
    try {
      const data = await api.get('/auth/me', 'user');
      setResult('ME: ' + JSON.stringify(data));
    } catch (err) {
      setResult('ERREUR: ' + err.message);
    }
  }

  async function handleLogout() {
    try {
      await api.post('/auth/logout', {}, 'user');
      clearToken('user');
      onLogout();
      setResult('Déconnecté');
    } catch (err) {
      setResult('ERREUR: ' + err.message);
    }
  }

  return (
    <div>
      <h2>Auth Utilisateur</h2>
      <button onClick={() => setMode('login')}>[Login]</button>{' '}
      <button onClick={() => setMode('register')}>[Register]</button>
      <form onSubmit={handleSubmit}>
        {mode === 'register' && (
          <>
            <div><label>Nom: <input value={form.name} onChange={set('name')} /></label></div>
            <div><label>Pays: <input value={form.country} onChange={set('country')} /></label></div>
          </>
        )}
        <div><label>Email: <input value={form.email} onChange={set('email')} /></label></div>
        <div><label>Mot de passe: <input type="password" value={form.password} onChange={set('password')} /></label></div>
        <button type="submit">{mode === 'login' ? 'Se connecter' : "S'inscrire"}</button>
      </form>
      {token && (
        <>
          <br />
          <button onClick={handleMe}>GET /auth/me</button>{' '}
          <button onClick={handleLogout}>Logout</button>
        </>
      )}
      <pre>{result}</pre>
    </div>
  );
}
