import { useState, useEffect, useCallback } from 'react';
import { api } from '../api';

export default function UserNotifications({ userToken, onResponse }) {
  const [notifs, setNotifs] = useState([]);
  const [unread, setUnread] = useState(0);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    const [r1, r2] = await Promise.all([
      api.get('/user/notifications?page=1&limit=20', 'user'),
      api.get('/user/notifications/unread-count', 'user'),
    ]);
    onResponse({ ...r1, method: 'GET', path: '/api/user/notifications' });
    if (r1.ok) { setNotifs(r1.data.notifications || []); setError(''); }
    else setError(r1.data?.error || 'Accès refusé');
    if (r2.ok) setUnread(r2.data.unread_count || 0);
  }, [onResponse]);

  useEffect(() => { if (userToken) load(); }, [userToken, load]);

  async function markRead(id) {
    const r = await api.patch(`/user/notifications/${id}/read`, {}, 'user');
    onResponse({ ...r, method: 'PATCH', path: `/api/user/notifications/${id}/read` });
    if (r.ok) load();
  }

  async function markAllRead() {
    const r = await api.patch('/user/notifications/read-all', {}, 'user');
    onResponse({ ...r, method: 'PATCH', path: '/api/user/notifications/read-all' });
    if (r.ok) load();
  }

  if (!userToken) return <div className="alert alert-warn">Connectez-vous pour accéder aux notifications.</div>;

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <div className="page-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            Notifications
            {unread > 0 && (
              <span className="badge badge-active">{unread} non lu(s)</span>
            )}
          </div>
          <div className="page-subtitle">Vos dernières alertes et mises à jour</div>
        </div>
        {unread > 0 && (
          <button className="btn btn-secondary btn-sm" onClick={markAllRead}>
            Tout marquer comme lu
          </button>
        )}
      </div>

      {error && <div className="alert alert-error">⚠ {error}</div>}

      {notifs.length === 0
        ? (
          <div className="empty-state" style={{ background: 'var(--white)', borderRadius: 12, border: '1px solid var(--gray-200)' }}>
            <div className="empty-state-icon">🔔</div>
            <div className="empty-state-text">Aucune notification</div>
          </div>
        )
        : notifs.map((n) => (
          <div
            key={n.id}
            className={`notif-item ${!n.is_read ? 'unread' : ''}`}
            onClick={() => !n.is_read && markRead(n.id)}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
              <div style={{ flex: 1 }}>
                <div className="notif-title">{n.title}</div>
                <div className="notif-body">{n.body}</div>
                <div className="notif-date">
                  {new Date(n.created_at).toLocaleString('fr-FR')}
                  {!n.is_read && <span style={{ marginLeft: 8, color: 'var(--red)', fontWeight: 600, fontSize: 11 }}>· Cliquer pour lire</span>}
                </div>
              </div>
              {!n.is_read && (
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--red)', marginTop: 4, flexShrink: 0 }} />
              )}
            </div>
          </div>
        ))
      }
    </div>
  );
}
