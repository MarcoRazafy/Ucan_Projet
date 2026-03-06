import { useState, useEffect } from 'react';
import { adminApi } from '../../services/api';
import { fmtDate } from '../../utils/helpers';
import Spinner from '../../components/Spinner';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [recentUsers, setRecentUsers] = useState([]);
  const [recentPubs, setRecentPubs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      adminApi.getUserStats(),
      adminApi.getUsers(new URLSearchParams({ page: 1, limit: 5 })),
      adminApi.getPublications(new URLSearchParams({ page: 1, limit: 5 })),
    ]).then(([statsR, usersR, pubsR]) => {
      if (statsR.ok) setStats(statsR.data);
      if (usersR.ok) setRecentUsers(usersR.data.users || []);
      if (pubsR.ok) setRecentPubs(pubsR.data.publications || []);
      setLoading(false);
    });
  }, []);

  const statCards = stats ? [
    { label: 'Utilisateurs', value: stats.total, icon: '👥', color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Actifs', value: stats.active, icon: '✅', color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'En attente', value: stats.pending, icon: '⏳', color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'Suspendus', value: stats.suspended, icon: '🚫', color: 'text-red-600', bg: 'bg-red-50' },
  ] : [];

  if (loading) {
    return <div className="flex justify-center py-20"><Spinner color="white" size="lg" /></div>;
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title" style={{ color: '#fff' }}>Dashboard</h1>
        <p className="page-sub" style={{ color: 'rgba(255,255,255,0.5)' }}>Vue d'ensemble de la plateforme</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map(s => (
          <div key={s.label} className="bg-white/10 backdrop-blur-sm rounded-xl p-5 border border-white/10">
            <div className={`w-9 h-9 rounded-lg ${s.bg} flex items-center justify-center text-lg mb-3`}>{s.icon}</div>
            <div className="text-2xl font-bold text-white">{s.value ?? '—'}</div>
            <div className="text-xs text-white/60 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white/10 backdrop-blur-sm rounded-xl border border-white/10 overflow-hidden">
          <div className="px-5 py-4 border-b border-white/10">
            <h3 className="text-sm font-semibold text-white">Derniers utilisateurs</h3>
          </div>
          <div className="divide-y divide-white/5">
            {recentUsers.length === 0 ? (
              <div className="px-5 py-8 text-center text-white/40 text-sm">Aucun utilisateur</div>
            ) : recentUsers.map(u => (
              <div key={u.id} className="flex items-center justify-between px-5 py-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#C0392B] flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                    {u.name?.charAt(0) || '?'}
                  </div>
                  <div>
                    <div className="text-sm font-medium text-white">{u.name}</div>
                    <div className="text-xs text-white/50">{u.email}</div>
                  </div>
                </div>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                  u.status === 'ACTIVE' ? 'bg-green-500/20 text-green-300' :
                  u.status === 'PENDING' ? 'bg-amber-500/20 text-amber-300' :
                  'bg-red-500/20 text-red-300'
                }`}>{u.status}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-sm rounded-xl border border-white/10 overflow-hidden">
          <div className="px-5 py-4 border-b border-white/10">
            <h3 className="text-sm font-semibold text-white">Dernières publications</h3>
          </div>
          <div className="divide-y divide-white/5">
            {recentPubs.length === 0 ? (
              <div className="px-5 py-8 text-center text-white/40 text-sm">Aucune publication</div>
            ) : recentPubs.map(p => (
              <div key={p.id} className="flex items-center justify-between px-5 py-3">
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-white truncate">{p.title}</div>
                  <div className="text-xs text-white/50">{fmtDate(p.created_at)}</div>
                </div>
                <span className={`ml-3 text-[10px] px-2 py-0.5 rounded-full font-semibold flex-shrink-0 ${
                  p.is_published ? 'bg-green-500/20 text-green-300' : 'bg-gray-500/20 text-gray-300'
                }`}>{p.is_published ? 'Publié' : 'Brouillon'}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
