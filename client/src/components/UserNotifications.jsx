import { useState } from 'react';
import { api } from '../api';

export default function UserNotifications({ userToken }) {
  const [notifs, setNotifs] = useState(null);
  const [unread, setUnread] = useState(null);
  const [page, setPage] = useState(1);
  const [notifId, setNotifId] = useState('');
  const [result, setResult] = useState('');

  async function loadNotifs() {
    try {
      const data = await api.get(`/user/notifications?page=${page}`, 'user');
      setNotifs(data);
      setResult('');
    } catch (err) {
      setResult('ERREUR: ' + err.message);
    }
  }

  async function loadUnread() {
    try {
      const data = await api.get('/user/notifications/unread-count', 'user');
      setUnread(data);
      setResult('');
    } catch (err) {
      setResult('ERREUR: ' + err.message);
    }
  }

  async function markRead(id) {
    try {
      const data = await api.patch(`/user/notifications/${id}/read`, {}, 'user');
      setResult('Marqué lu: ' + JSON.stringify(data));
      loadNotifs();
    } catch (err) {
      setResult('ERREUR: ' + err.message);
    }
  }

  async function markAllRead() {
    try {
      const data = await api.patch('/user/notifications/read-all', {}, 'user');
      setResult('Tous lus: ' + JSON.stringify(data));
      loadNotifs();
    } catch (err) {
      setResult('ERREUR: ' + err.message);
    }
  }

  if (!userToken) return <p><em>Connectez-vous en tant qu'utilisateur pour accéder.</em></p>;

  return (
    <div>
      <h2>Notifications (Utilisateur)</h2>
      <button onClick={loadUnread}>GET /user/notifications/unread-count</button>
      {unread !== null && <strong> Non lus: {unread.unread_count}</strong>}
      <br /><br />
      <button onClick={markAllRead}>PATCH /user/notifications/read-all</button>
      <hr />
      Page:{' '}
      <input type="number" value={page} min={1} onChange={(e) => setPage(e.target.value)} style={{ width: 50 }} />{' '}
      <button onClick={loadNotifs}>GET /user/notifications</button>
      {notifs && (
        <div>
          <p>Total: {notifs.total} | Non lus: {notifs.unread_count}</p>
          <table border="1" cellPadding="4">
            <thead>
              <tr><th>ID</th><th>Type</th><th>Titre</th><th>Lu</th><th>Date</th><th>Action</th></tr>
            </thead>
            <tbody>
              {notifs.notifications.map((n) => (
                <tr key={n.id}>
                  <td>{n.id}</td>
                  <td>{n.type}</td>
                  <td>{n.title || '-'}</td>
                  <td>{n.is_read ? 'Oui' : 'Non'}</td>
                  <td>{new Date(n.created_at).toLocaleDateString()}</td>
                  <td>
                    {!n.is_read && <button onClick={() => markRead(n.id)}>Marquer lu</button>}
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
