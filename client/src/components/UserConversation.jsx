import { useState, useEffect, useCallback, useRef } from 'react';
import { api } from '../api';

export default function UserConversation({ userToken, onResponse }) {
  const [messages, setMessages] = useState([]);
  const [content, setContent] = useState('');
  const [error, setError] = useState('');
  const endRef = useRef(null);

  const loadMessages = useCallback(async () => {
    const r = await api.get('/user/conversation/messages', 'user');
    onResponse({ ...r, method: 'GET', path: '/api/user/conversation/messages' });
    if (r.ok) { setMessages(r.data.messages || []); setError(''); setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 80); }
    else setError(r.data?.error || 'Accès refusé');
  }, [onResponse]);

  useEffect(() => { if (userToken) loadMessages(); }, [userToken, loadMessages]);

  async function sendMessage(e) {
    e.preventDefault();
    if (!content.trim()) return;
    const r = await api.post('/user/conversation/messages', { content }, 'user');
    onResponse({ ...r, method: 'POST', path: '/api/user/conversation/messages' });
    if (r.ok) { setContent(''); loadMessages(); }
    else setError(r.data?.error || 'Envoi échoué');
  }

  if (!userToken) return <div className="alert alert-warn">Connectez-vous pour accéder à la messagerie.</div>;

  return (
    <div>
      <div className="page-title">Messagerie</div>
      <div className="page-subtitle">Échangez avec notre équipe de conseillers</div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <div className="td-avatar" style={{ width: 28, height: 28, fontSize: 12, background: 'var(--red)' }}>C</div>
            Conseiller UCAN
          </div>
          <button className="btn btn-secondary btn-sm" onClick={loadMessages}>Actualiser</button>
        </div>
        <div style={{ padding: 16 }}>
          {error && <div className="alert alert-error">⚠ {error}</div>}
          <div className="chat-window">
            {messages.length === 0 && (
              <div className="empty-state" style={{ padding: 32 }}>
                <div className="empty-state-icon">💬</div>
                <div className="empty-state-text">Aucun message. Démarrez la conversation !</div>
              </div>
            )}
            {messages.map((m) => (
              <div key={m.id} className={`msg ${m.sender_role === 'USER' ? 'msg-user' : 'msg-admin'}`}>
                {m.content}
                <div className="msg-meta">
                  {m.sender_role === 'USER' ? 'Vous' : 'Conseiller'} · {new Date(m.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            ))}
            <div ref={endRef} />
          </div>
          <form onSubmit={sendMessage} style={{ display: 'flex', gap: 8 }}>
            <input
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Écrivez un message..."
              style={{ flex: 1, padding: '10px 14px', border: '1.5px solid var(--gray-200)', borderRadius: 8, fontSize: 13, fontFamily: 'inherit', outline: 'none', transition: 'border .15s' }}
              onFocus={(e) => e.target.style.borderColor = 'var(--red)'}
              onBlur={(e) => e.target.style.borderColor = 'var(--gray-200)'}
            />
            <button type="submit" className="btn btn-primary">Envoyer</button>
          </form>
        </div>
      </div>
    </div>
  );
}
