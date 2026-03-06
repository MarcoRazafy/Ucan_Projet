import { useState, useEffect, useCallback, useRef } from 'react';
import { api } from '../api';

export default function AdminConversations({ adminToken, onResponse }) {
  const [convs, setConvs] = useState([]);
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [reply, setReply] = useState('');
  const endRef = useRef(null);

  const loadConvs = useCallback(async () => {
    const r = await api.get('/admin/conversations?page=1&limit=20', 'admin');
    onResponse({ ...r, method: 'GET', path: '/api/admin/conversations' });
    if (r.ok) setConvs(r.data.conversations || []);
  }, [onResponse]);

  useEffect(() => { if (adminToken) loadConvs(); }, [adminToken, loadConvs]);

  async function openConv(conv) {
    setSelected(conv);
    const r = await api.get(`/admin/conversations/${conv.id}/messages`, 'admin');
    onResponse({ ...r, method: 'GET', path: `/api/admin/conversations/${conv.id}/messages` });
    if (r.ok) { setMessages(r.data.messages || []); setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 80); }
  }

  async function sendReply(e) {
    e.preventDefault();
    if (!reply.trim() || !selected) return;
    const r = await api.post(`/admin/conversations/${selected.id}/messages`, { content: reply }, 'admin');
    onResponse({ ...r, method: 'POST', path: `/api/admin/conversations/${selected.id}/messages` });
    if (r.ok) { setReply(''); openConv(selected); }
  }

  if (!adminToken) return <div className="alert alert-warn">Connectez-vous en tant qu'admin pour gérer les conversations.</div>;

  return (
    <div>
      <div className="page-title">Messages</div>
      <div className="page-subtitle">Conversations avec les membres de la plateforme</div>

      <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: 16, minHeight: 560 }}>
        <div className="card">
          <div className="card-header">
            <div className="card-title">Conversations ({convs.length})</div>
            <button className="btn btn-secondary btn-sm" onClick={loadConvs}>↻</button>
          </div>
          <div className="conv-list" style={{ maxHeight: 520, overflowY: 'auto' }}>
            {convs.length === 0
              ? (
                <div className="empty-state" style={{ padding: 24 }}>
                  <div className="empty-state-icon">💬</div>
                  <div className="empty-state-text">Aucune conversation</div>
                </div>
              )
              : convs.map((c) => (
                <div
                  key={c.id}
                  className={`conv-item ${selected?.id === c.id ? 'selected' : ''}`}
                  onClick={() => openConv(c)}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
                    <div className="td-avatar" style={{ width: 26, height: 26, fontSize: 11 }}>
                      {(c.user_name || 'U').charAt(0)}
                    </div>
                    <div className="conv-name">{c.user_name || `Utilisateur #${c.user_id}`}</div>
                    {c.unread_admin_count > 0 && (
                      <span className="badge badge-active" style={{ marginLeft: 'auto', fontSize: 10, padding: '1px 6px' }}>
                        {c.unread_admin_count}
                      </span>
                    )}
                  </div>
                  <div className="conv-preview">{c.last_message || 'Aucun message'}</div>
                </div>
              ))
            }
          </div>
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
          {!selected
            ? (
              <div className="empty-state" style={{ flex: 1 }}>
                <div className="empty-state-icon">💬</div>
                <div className="empty-state-text">Sélectionnez une conversation</div>
              </div>
            )
            : (
              <>
                <div className="card-header">
                  <div className="card-title">
                    <div className="td-avatar" style={{ width: 28, height: 28, fontSize: 12 }}>
                      {(selected.user_name || 'U').charAt(0)}
                    </div>
                    {selected.user_name || `Utilisateur #${selected.user_id}`}
                  </div>
                </div>
                <div style={{ flex: 1, padding: 16, display: 'flex', flexDirection: 'column' }}>
                  <div className="chat-window" style={{ flex: 1, height: 'auto', minHeight: 320 }}>
                    {messages.length === 0 && (
                      <div className="empty-state" style={{ padding: 24 }}>
                        <div className="empty-state-text">Aucun message</div>
                      </div>
                    )}
                    {messages.map((m) => (
                      <div key={m.id} className={`msg ${m.sender_role === 'ADMIN' ? 'msg-admin' : 'msg-user'}`}>
                        {m.content}
                        <div className="msg-meta">
                          {m.sender_role} · {new Date(m.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    ))}
                    <div ref={endRef} />
                  </div>
                  <form onSubmit={sendReply} style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                    <input
                      value={reply}
                      onChange={(e) => setReply(e.target.value)}
                      placeholder="Répondre..."
                      style={{ flex: 1, padding: '9px 12px', border: '1.5px solid var(--gray-200)', borderRadius: 8, fontSize: 13, fontFamily: 'inherit', outline: 'none' }}
                      onFocus={(e) => e.target.style.borderColor = 'var(--red)'}
                      onBlur={(e) => e.target.style.borderColor = 'var(--gray-200)'}
                    />
                    <button type="submit" className="btn btn-primary">Envoyer</button>
                  </form>
                </div>
              </>
            )
          }
        </div>
      </div>
    </div>
  );
}
