import { useState, useEffect, useCallback } from 'react';
import { userApi } from '../../services/api';
import { timeAgo } from '../../utils/helpers';
import Alert from '../../components/Alert';
import EmptyState from '../../components/EmptyState';
import Spinner from '../../components/Spinner';

export default function NotificationsPage() {
  const [notifs, setNotifs] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const limit = 15;

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit });
    const r = await userApi.getNotifications(params);
    if (r.ok) { setNotifs(r.data.notifications || []); setTotal(r.data.total || 0); setError(''); }
    else setError(r.data?.error || 'Impossible de charger les notifications');
    setLoading(false);
  }, [page]);

  useEffect(() => { load(); }, [load]);

  async function markRead(id) {
    await userApi.markRead(id);
    setNotifs(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
  }

  async function markAll() {
    await userApi.markAllRead();
    setNotifs(prev => prev.map(n => ({ ...n, is_read: true })));
  }

  const unreadCount = notifs.filter(n => !n.is_read).length;

  return (
    <div className="max-w-3xl mx-auto">
      <div className="page-header flex items-start justify-between">
        <div>
          <h1 className="page-title">Notifications</h1>
          <p className="page-sub">Vos alertes et mises à jour récentes</p>
        </div>
        {unreadCount > 0 && (
          <button onClick={markAll} className="btn-secondary text-xs">
            Tout marquer lu
          </button>
        )}
      </div>

      {error && <Alert type="error">{error}</Alert>}

      {loading ? (
        <div className="flex justify-center py-12"><Spinner color="red" size="md" /></div>
      ) : notifs.length === 0 ? (
        <EmptyState icon="🔔" title="Aucune notification" sub="Vous serez notifié des nouvelles publications et mises à jour" />
      ) : (
        <div className="card divide-y divide-gray-100">
          {notifs.map(n => (
            <div
              key={n.id}
              className={`flex items-start gap-3 p-4 cursor-pointer transition-colors ${!n.is_read ? 'bg-[#FDECEA]/50' : 'hover:bg-gray-50'}`}
              onClick={() => !n.is_read && markRead(n.id)}
            >
              <div className={`mt-0.5 w-2 h-2 rounded-full flex-shrink-0 ${!n.is_read ? 'bg-[#C0392B]' : 'bg-transparent'}`} />
              <div className="flex-1 min-w-0">
                <p className={`text-sm leading-relaxed ${!n.is_read ? 'font-medium text-gray-900' : 'text-gray-700'}`}>
                  {n.message}
                </p>
                <p className="text-xs text-gray-400 mt-1">{timeAgo(n.created_at)}</p>
              </div>
              {!n.is_read && (
                <span className="text-[10px] bg-[#C0392B] text-white px-1.5 py-0.5 rounded-full font-semibold flex-shrink-0">
                  Nouveau
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      {total > limit && (
        <div className="flex items-center justify-between mt-5 pt-4 border-t border-gray-200">
          <button className="btn-secondary" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>← Précédent</button>
          <span className="text-xs text-gray-500">Page {page} · {total} notification(s)</span>
          <button className="btn-secondary" disabled={page * limit >= total} onClick={() => setPage(p => p + 1)}>Suivant →</button>
        </div>
      )}
    </div>
  );
}
