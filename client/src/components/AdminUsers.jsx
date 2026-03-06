import { useState, useEffect, useCallback } from 'react';
import { api } from '../api';

function StatusBadge({ status }) {
  const map = { ACTIVE: 'badge-active', PENDING: 'badge-pending', SUSPENDED: 'badge-suspended', DELETED: 'badge-deleted' };
  const labels = { ACTIVE: 'Actif', PENDING: 'En attente', SUSPENDED: 'Suspendu', DELETED: 'Supprimé' };
  return <span className={`badge ${map[status] || 'badge-deleted'}`}>{labels[status] || status}</span>;
}

export default function AdminUsers({ adminToken, onResponse }) {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 10;

  const load = useCallback(async () => {
    const params = new URLSearchParams({ page, limit });
    if (search) params.set('search', search);
    if (status) params.set('status', status);
    const r = await api.get(`/admin/users?${params}`, 'admin');
    onResponse({ ...r, method: 'GET', path: `/api/admin/users?${params}` });
    if (r.ok) { setUsers(r.data.users || []); setTotal(r.data.total || 0); }
  }, [page, search, status, onResponse]);

  useEffect(() => { if (adminToken) load(); }, [adminToken, load]);

  useEffect(() => {
    if (!adminToken) return;
    api.get('/admin/users/stats', 'admin').then((r) => { if (r.ok) setStats(r.data); });
  }, [adminToken]);

  async function action(method, path) {
    const fn = method === 'DELETE' ? api.delete : api.patch;
    const r = await fn(path, method === 'DELETE' ? 'admin' : {}, 'admin');
    onResponse({ ...r, method, path: '/api' + path });
    load();
  }

  if (!adminToken) return <div className="alert alert-warn">Connectez-vous en tant qu'admin pour gérer les utilisateurs.</div>;

  return (
    <div>
      <div className="page-title">Utilisateurs</div>
      <div className="page-subtitle">Gestion des comptes membres de la plateforme</div>

      {stats && (
        <div className="stats-row">
          {[
            { label: 'Total', value: stats.total, icon: '👥' },
            { label: 'Actifs', value: stats.active, icon: '✅' },
            { label: 'En attente', value: stats.pending, icon: '⏳' },
            { label: 'Suspendus', value: stats.suspended, icon: '🚫' },
          ].map((s) => (
            <div key={s.label} className="stat-card">
              <div className="stat-card-icon">{s.icon}</div>
              <div className="stat-number">{s.value ?? '—'}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      <div className="data-table-wrap">
        <div className="data-table-header">
          <div className="data-table-title">Liste des utilisateurs</div>
          <div className="filter-row" style={{ margin: 0 }}>
            <input
              placeholder="Rechercher nom/email..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              style={{ minWidth: 200 }}
            />
            <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
              <option value="">Tous les statuts</option>
              <option value="PENDING">En attente</option>
              <option value="ACTIVE">Actif</option>
              <option value="SUSPENDED">Suspendu</option>
            </select>
            <button className="btn btn-secondary btn-sm" onClick={load}>Rafraîchir</button>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Nom</th>
                <th>Email</th>
                <th>Pays</th>
                <th>Statut</th>
                <th>Créé le</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 && (
                <tr>
                  <td colSpan={6}>
                    <div className="empty-state">
                      <div className="empty-state-icon">👥</div>
                      <div className="empty-state-text">Aucun utilisateur trouvé</div>
                    </div>
                  </td>
                </tr>
              )}
              {users.map((u) => (
                <tr key={u.id}>
                  <td>
                    <div className="td-user">
                      <div className="td-avatar">{u.name?.charAt(0) || '?'}</div>
                      <div className="td-name">{u.name}</div>
                    </div>
                  </td>
                  <td style={{ color: 'var(--gray-700)' }}>{u.email}</td>
                  <td style={{ color: 'var(--gray-700)' }}>{u.country || '—'}</td>
                  <td><StatusBadge status={u.status} /></td>
                  <td style={{ fontSize: 12, color: 'var(--gray-500)' }}>
                    {new Date(u.created_at).toLocaleDateString('fr-FR')}
                  </td>
                  <td>
                    <div className="inline-act">
                      {u.status === 'PENDING' && (
                        <button className="btn btn-success btn-xs" onClick={() => action('PATCH', `/admin/users/${u.id}/activate`)}>
                          Activer
                        </button>
                      )}
                      {u.status === 'ACTIVE' && (
                        <button className="btn btn-secondary btn-xs" onClick={() => action('PATCH', `/admin/users/${u.id}/suspend`)}>
                          Suspendre
                        </button>
                      )}
                      {u.status === 'SUSPENDED' && (
                        <button className="btn btn-outline btn-xs" onClick={() => action('PATCH', `/admin/users/${u.id}/reactivate`)}>
                          Réactiver
                        </button>
                      )}
                      {u.status !== 'DELETED' && (
                        <button className="btn btn-danger btn-xs" onClick={() => { if (confirm('Supprimer cet utilisateur ?')) action('DELETE', `/admin/users/${u.id}`); }}>
                          Supprimer
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{ padding: '12px 20px', borderTop: '1px solid var(--gray-200)' }}>
          <div className="pagination">
            <button className="btn btn-secondary btn-sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
              ← Précédent
            </button>
            <span className="page-info">Page {page} · {total} utilisateur(s)</span>
            <button className="btn btn-secondary btn-sm" disabled={page * limit >= total} onClick={() => setPage((p) => p + 1)}>
              Suivant →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
