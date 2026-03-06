import { useState, useEffect, useCallback } from 'react';
import { adminApi } from '../../services/api';
import { fmtDate, statusBadgeClass, statusLabel } from '../../utils/helpers';
import Alert from '../../components/Alert';
import Spinner from '../../components/Spinner';
import EmptyState from '../../components/EmptyState';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [actionErr, setActionErr] = useState('');
  const limit = 10;

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit });
    if (search) params.set('search', search);
    if (status) params.set('status', status);
    const r = await adminApi.getUsers(params);
    if (r.ok) { setUsers(r.data.users || []); setTotal(r.data.total || 0); }
    setLoading(false);
  }, [page, search, status]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    adminApi.getUserStats().then(r => { if (r.ok) setStats(r.data); });
  }, []);

  async function doAction(fn) {
    setActionErr('');
    const r = await fn();
    if (!r.ok) setActionErr(r.data?.error || 'Une erreur est survenue');
    else load();
  }

  const statCards = stats ? [
    { label: 'Total', value: stats.total, color: 'bg-blue-500/20 text-blue-300' },
    { label: 'Actifs', value: stats.active, color: 'bg-green-500/20 text-green-300' },
    { label: 'En attente', value: stats.pending, color: 'bg-amber-500/20 text-amber-300' },
    { label: 'Suspendus', value: stats.suspended, color: 'bg-red-500/20 text-red-300' },
  ] : [];

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title" style={{ color: '#fff' }}>Utilisateurs</h1>
        <p className="page-sub" style={{ color: 'rgba(255,255,255,0.5)' }}>Gestion des comptes membres</p>
      </div>

      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {statCards.map(s => (
            <div key={s.label} className={`${s.color} rounded-xl p-4`}>
              <div className="text-2xl font-bold">{s.value ?? '—'}</div>
              <div className="text-xs opacity-80">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {actionErr && <Alert type="error" onClose={() => setActionErr('')}>{actionErr}</Alert>}

      <div className="bg-white/10 backdrop-blur-sm rounded-xl border border-white/10 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-white/10">
          <div className="text-sm font-semibold text-white">Liste des utilisateurs ({total})</div>
          <div className="flex gap-2 flex-wrap">
            <input
              placeholder="Rechercher..."
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
              className="px-3 py-1.5 rounded-lg text-sm bg-white/10 border border-white/20 text-white placeholder-white/40 focus:outline-none focus:border-white/40"
              style={{ minWidth: 180 }}
            />
            <select
              value={status}
              onChange={e => { setStatus(e.target.value); setPage(1); }}
              className="px-3 py-1.5 rounded-lg text-sm bg-white/10 border border-white/20 text-white focus:outline-none focus:border-white/40"
            >
              <option value="" className="bg-gray-800">Tous les statuts</option>
              <option value="PENDING" className="bg-gray-800">En attente</option>
              <option value="ACTIVE" className="bg-gray-800">Actif</option>
              <option value="SUSPENDED" className="bg-gray-800">Suspendu</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-12"><Spinner color="white" size="md" /></div>
        ) : users.length === 0 ? (
          <div className="py-12">
            <EmptyState icon="👥" title="Aucun utilisateur" sub="Aucun utilisateur ne correspond à votre recherche" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  {['Nom', 'Email', 'Pays', 'Statut', 'Inscrit le', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-white/50 uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} className="border-t border-white/5 hover:bg-white/5 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-[#C0392B] flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                          {u.name?.charAt(0) || '?'}
                        </div>
                        <span className="text-sm font-medium text-white">{u.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-white/70">{u.email}</td>
                    <td className="px-4 py-3 text-sm text-white/70">{u.country || '—'}</td>
                    <td className="px-4 py-3">
                      <span className={statusBadgeClass(u.status)}>{statusLabel(u.status)}</span>
                    </td>
                    <td className="px-4 py-3 text-xs text-white/50">{fmtDate(u.created_at)}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1.5 flex-wrap">
                        {u.status === 'PENDING' && (
                          <button className="btn-success text-xs py-1 px-2.5" onClick={() => doAction(() => adminApi.activateUser(u.id))}>Activer</button>
                        )}
                        {u.status === 'ACTIVE' && (
                          <button className="btn-secondary text-xs py-1 px-2.5" onClick={() => doAction(() => adminApi.suspendUser(u.id))}>Suspendre</button>
                        )}
                        {u.status === 'SUSPENDED' && (
                          <button className="btn-secondary text-xs py-1 px-2.5" onClick={() => doAction(() => adminApi.reactivateUser(u.id))}>Réactiver</button>
                        )}
                        {u.status !== 'DELETED' && (
                          <button className="btn-danger text-xs py-1 px-2.5" onClick={() => { if (confirm('Supprimer cet utilisateur ?')) doAction(() => adminApi.deleteUser(u.id)); }}>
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
        )}

        <div className="flex items-center justify-between px-5 py-3 border-t border-white/10">
          <button className="btn-secondary text-xs" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>← Précédent</button>
          <span className="text-xs text-white/50">Page {page} · {total} utilisateur(s)</span>
          <button className="btn-secondary text-xs" disabled={page * limit >= total} onClick={() => setPage(p => p + 1)}>Suivant →</button>
        </div>
      </div>
    </div>
  );
}
