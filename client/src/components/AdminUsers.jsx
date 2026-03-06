import { useEffect, useState } from 'react';
import { api } from '../api';

export default function AdminUsers({ adminToken }) {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [users, setUsers] = useState(null);
  const [stats, setStats] = useState(null);
  const [result, setResult] = useState('');

  async function loadUsers() {
    try {
      const params = new URLSearchParams({
        page: String(page),
        ...(search && { search }),
        ...(status && { status })
      });

      const data = await api.get(`/admin/users?${params.toString()}`, 'admin');
      setUsers(data);
      setResult('');
    } catch (err) {
      setResult('ERREUR: ' + err.message);
    }
  }

  async function loadStats() {
    try {
      const data = await api.get('/admin/users/stats', 'admin');
      setStats(data);
      setResult('');
    } catch (err) {
      setResult('ERREUR: ' + err.message);
    }
  }

  async function action(id, type) {
    try {
      if (type === 'delete') {
        await api.delete(`/admin/users/${id}`, 'admin');
      } else {
        await api.patch(`/admin/users/${id}/${type}`, {}, 'admin');
      }
      setResult(`OK: ${type} user ${id}`);
      loadUsers();
    } catch (err) {
      setResult('ERREUR: ' + err.message);
    }
  }

  useEffect(() => {
    if (adminToken) {
      loadUsers();
    }
  }, [adminToken, page]);
  if (!adminToken) return <p><em>Connectez-vous en admin pour accéder.</em></p>;

  return (
    <div>
      <h2>Gestion Utilisateurs (Admin)</h2>

      <button onClick={loadStats}>GET /admin/users/stats</button>
      {stats && <pre>{JSON.stringify(stats, null, 2)}</pre>}

      <hr />

      <div>
        <input
          placeholder="Recherche email/nom"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />{' '}

        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Tous statuts</option>
          <option value="PENDING">PENDING</option>
          <option value="ACTIVE">ACTIVE</option>
          <option value="SUSPENDED">SUSPENDED</option>
          <option value="DELETED">DELETED</option>
        </select>{' '}

        <input
          type="number"
          value={page}
          min={1}
          onChange={(e) => setPage(Number(e.target.value))}
          style={{ width: 50 }}
        />{' '}

        <button onClick={loadUsers}>GET /admin/users</button>
      </div>

      {users && (
        <div>
          <p>
            Total: {users.total} | Page: {users.page}/{Math.ceil(users.total / users.limit)}
          </p>

          <table border="1" cellPadding="4">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nom</th>
                <th>Email</th>
                <th>Status</th>
                <th>Expire</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.users.map((u) => (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.status}</td>
                  <td>
                    {u.subscription_expires_at
                      ? new Date(u.subscription_expires_at).toLocaleDateString()
                      : '-'}
                  </td>
                  <td>
                    <button onClick={() => action(u.id, 'activate')}>Activer</button>{' '}
                    <button onClick={() => action(u.id, 'suspend')}>Suspendre</button>{' '}
                    <button onClick={() => action(u.id, 'reactivate')}>Réactiver</button>{' '}
                    <button onClick={() => action(u.id, 'delete')}>Supprimer</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {result && <pre>{result}</pre>}
    </div>
  );
}