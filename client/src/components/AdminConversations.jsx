import { useState } from 'react';
import { api } from '../api';

export default function AdminConversations({ adminToken }) {
  const [conversations, setConversations] = useState(null);
  const [activeConv, setActiveConv] = useState(null);
  const [messages, setMessages] = useState(null);
  const [reply, setReply] = useState('');
  const [page, setPage] = useState(1);
  const [result, setResult] = useState('');

  async function loadConversations() {
    try {
      const data = await api.get(`/admin/conversations?page=${page}`, 'admin');
      setConversations(data);
      setResult('');
    } catch (err) {
      setResult('ERREUR: ' + err.message);
    }
  }

  async function openConversation(id) {
    setActiveConv(id);
    try {
      const data = await api.get(`/admin/conversations/${id}/messages`, 'admin');
      setMessages(data);
      setResult('');
    } catch (err) {
      setResult('ERREUR: ' + err.message);
    }
  }

  async function sendReply(e) {
    e.preventDefault();
    if (!reply.trim()) return;
    try {
      const data = await api.post(`/admin/conversations/${activeConv}/messages`, { content: reply }, 'admin');
      setReply('');
      setResult('Envoyé: ' + JSON.stringify(data));
      openConversation(activeConv);
    } catch (err) {
      setResult('ERREUR: ' + err.message);
    }
  }

  if (!adminToken) return <p><em>Connectez-vous en admin pour accéder.</em></p>;

  return (
    <div>
      <h2>Messagerie (Admin)</h2>
      <div>
        Page:{' '}
        <input type="number" value={page} min={1} onChange={(e) => setPage(e.target.value)} style={{ width: 50 }} />{' '}
        <button onClick={loadConversations}>GET /admin/conversations</button>
      </div>
      {conversations && (
        <table border="1" cellPadding="4">
          <thead>
            <tr><th>ID Conv</th><th>User</th><th>Dernier message</th><th>Non lus (admin)</th><th>Action</th></tr>
          </thead>
          <tbody>
            {conversations.conversations.map((c) => (
              <tr key={c.id}>
                <td>{c.id}</td>
                <td>{c.user_name} ({c.user_email})</td>
                <td>{c.last_message ? c.last_message.substring(0, 40) + '...' : '-'}</td>
                <td>{c.unread_admin_count}</td>
                <td><button onClick={() => openConversation(c.id)}>Ouvrir</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {activeConv && messages && (
        <div>
          <hr />
          <h3>Conversation #{activeConv}</h3>
          <div>
            {messages.messages.map((m) => (
              <div key={m.id}>
                <strong>[{m.sender_type}]</strong> {m.content}{' '}
                <em>({new Date(m.sent_at).toLocaleString()})</em>{' '}
                {m.is_read_by_admin ? '(lu admin)' : '(non lu admin)'}{' '}
                {m.is_read_by_user ? '(lu user)' : '(non lu user)'}
              </div>
            ))}
          </div>
          <form onSubmit={sendReply}>
            <textarea value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Réponse..." rows={3} cols={50} />
            <br />
            <button type="submit">POST /admin/conversations/:id/messages</button>
          </form>
        </div>
      )}
      {result && <pre>{result}</pre>}
    </div>
  );
}
