import { useState, useEffect, useRef } from 'react';
import { userApi } from '../../services/api';
import { fmtDateTime } from '../../utils/helpers';
import { useAuth } from '../../contexts/AuthContext';
import Alert from '../../components/Alert';
import Spinner from '../../components/Spinner';

export default function MessagesPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef(null);

  async function loadMessages() {
    const r = await userApi.getMessages();
    if (r.ok) { setMessages(r.data.messages || []); setError(''); }
    else setError(r.data?.error || 'Impossible de charger la conversation');
    setLoading(false);
  }

  useEffect(() => { loadMessages(); }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function send(e) {
    e.preventDefault();
    if (!text.trim()) return;
    setSending(true);
    const r = await userApi.sendMessage({ content: text.trim() });
    if (r.ok) { setText(''); loadMessages(); }
    else setError(r.data?.error || 'Erreur lors de l\'envoi');
    setSending(false);
  }

  return (
    <div className="max-w-3xl mx-auto flex flex-col" style={{ height: 'calc(100vh - 120px)' }}>
      <div className="page-header flex-shrink-0">
        <h1 className="page-title">Messagerie</h1>
        <p className="page-sub">Échangez directement avec notre équipe</p>
      </div>

      {error && <Alert type="error" className="flex-shrink-0">{error}</Alert>}

      <div className="card flex flex-col flex-1 min-h-0">
        <div className="flex items-center gap-3 px-5 py-3 border-b border-gray-100 flex-shrink-0">
          <div className="w-8 h-8 rounded-full bg-[#C0392B] flex items-center justify-center text-white text-xs font-bold">U</div>
          <div>
            <div className="text-sm font-semibold text-gray-900">Support UCAN</div>
            <div className="text-xs text-green-600 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block" />
              En ligne
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3 min-h-0">
          {loading ? (
            <div className="flex justify-center py-8"><Spinner color="red" size="md" /></div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-12">
              <div className="text-4xl mb-3">💬</div>
              <div className="text-sm font-medium text-gray-700 mb-1">Démarrez la conversation</div>
              <div className="text-xs text-gray-400">Notre équipe vous répondra dans les plus brefs délais</div>
            </div>
          ) : (
            messages.map(m => {
              const isUser = m.sender_role === 'user';
              return (
                <div key={m.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-xs lg:max-w-md px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                    isUser
                      ? 'bg-[#C0392B] text-white rounded-br-sm'
                      : 'bg-gray-100 text-gray-800 rounded-bl-sm'
                  }`}>
                    <p>{m.content}</p>
                    <p className={`text-[10px] mt-1 ${isUser ? 'text-white/70' : 'text-gray-400'}`}>
                      {fmtDateTime(m.created_at)}
                    </p>
                  </div>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>

        <form onSubmit={send} className="flex gap-2 px-4 py-3 border-t border-gray-100 flex-shrink-0">
          <input
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="Écrivez votre message..."
            className="input-field flex-1"
            disabled={sending}
          />
          <button type="submit" className="btn-primary flex-shrink-0" disabled={sending || !text.trim()}>
            {sending ? <Spinner size="sm" /> : 'Envoyer'}
          </button>
        </form>
      </div>
    </div>
  );
}
