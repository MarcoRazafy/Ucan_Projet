import { useState, useEffect, useCallback, useRef } from 'react';
import { adminApi } from '../../services/api';
import { fmtDateTime, timeAgo } from '../../utils/helpers';
import Spinner from '../../components/Spinner';
import EmptyState from '../../components/EmptyState';

export default function AdminMessagesPage() {
  const [convs, setConvs] = useState([]);
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [reply, setReply] = useState('');
  const [loading, setLoading] = useState(true);
  const [msgLoading, setMsgLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  const loadConvs = useCallback(async () => {
    setLoading(true);
    const r = await adminApi.getConversations(new URLSearchParams({ page: 1, limit: 20 }));
    if (r.ok) setConvs(r.data.conversations || []);
    setLoading(false);
  }, []);

  useEffect(() => { loadConvs(); }, [loadConvs]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function selectConv(conv) {
    setSelected(conv);
    setMsgLoading(true);
    const r = await adminApi.getConvMessages(conv.id);
    if (r.ok) setMessages(r.data.messages || []);
    setMsgLoading(false);
  }

  async function sendReply(e) {
    e.preventDefault();
    if (!reply.trim() || !selected) return;
    setSending(true);
    const r = await adminApi.replyMessage(selected.id, { content: reply.trim() });
    if (r.ok) { setReply(''); const r2 = await adminApi.getConvMessages(selected.id); if (r2.ok) setMessages(r2.data.messages || []); }
    setSending(false);
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title" style={{ color: '#fff' }}>Messages</h1>
        <p className="page-sub" style={{ color: 'rgba(255,255,255,0.5)' }}>Conversations avec les membres</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5" style={{ minHeight: 500 }}>
        <div className="bg-white/10 backdrop-blur-sm rounded-xl border border-white/10 overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-white/10 flex-shrink-0">
            <div className="text-sm font-semibold text-white">Conversations ({convs.length})</div>
          </div>
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="flex justify-center py-8"><Spinner color="white" size="sm" /></div>
            ) : convs.length === 0 ? (
              <div className="py-8"><EmptyState icon="💬" title="Aucune conversation" sub="" /></div>
            ) : convs.map(c => (
              <div
                key={c.id}
                onClick={() => selectConv(c)}
                className={`flex items-center gap-3 px-4 py-3 cursor-pointer border-b border-white/5 transition-colors ${selected?.id === c.id ? 'bg-white/20' : 'hover:bg-white/10'}`}
              >
                <div className="w-9 h-9 rounded-full bg-[#C0392B] flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                  {c.user_name?.charAt(0) || '?'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-white truncate">{c.user_name}</div>
                  <div className="text-xs text-white/50 truncate">{c.last_message || 'Aucun message'}</div>
                </div>
                <div className="text-[10px] text-white/30 flex-shrink-0">{timeAgo(c.updated_at || c.created_at)}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 bg-white/10 backdrop-blur-sm rounded-xl border border-white/10 flex flex-col overflow-hidden">
          {!selected ? (
            <div className="flex-1 flex items-center justify-center">
              <EmptyState icon="💬" title="Sélectionnez une conversation" sub="Cliquez sur un utilisateur pour voir ses messages" />
            </div>
          ) : (
            <>
              <div className="flex items-center gap-3 px-5 py-3 border-b border-white/10 flex-shrink-0">
                <div className="w-8 h-8 rounded-full bg-[#C0392B] flex items-center justify-center text-white text-xs font-bold">
                  {selected.user_name?.charAt(0) || '?'}
                </div>
                <div>
                  <div className="text-sm font-semibold text-white">{selected.user_name}</div>
                  <div className="text-xs text-white/40">{selected.user_email}</div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3" style={{ minHeight: 300, maxHeight: 400 }}>
                {msgLoading ? (
                  <div className="flex justify-center py-8"><Spinner color="white" size="sm" /></div>
                ) : messages.length === 0 ? (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-sm text-white/40">Aucun message dans cette conversation</div>
                  </div>
                ) : messages.map(m => {
                  const isAdmin = m.sender_role === 'admin';
                  return (
                    <div key={m.id} className={`flex ${isAdmin ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-xs lg:max-w-sm px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                        isAdmin ? 'bg-[#C0392B] text-white rounded-br-sm' : 'bg-white/20 text-white rounded-bl-sm'
                      }`}>
                        <p>{m.content}</p>
                        <p className="text-[10px] mt-1 opacity-60">{fmtDateTime(m.created_at)}</p>
                      </div>
                    </div>
                  );
                })}
                <div ref={bottomRef} />
              </div>

              <form onSubmit={sendReply} className="flex gap-2 px-4 py-3 border-t border-white/10 flex-shrink-0">
                <input
                  value={reply}
                  onChange={e => setReply(e.target.value)}
                  placeholder="Répondre..."
                  className="flex-1 px-3 py-2 rounded-lg text-sm bg-white/10 border border-white/20 text-white placeholder-white/30 focus:outline-none focus:border-white/50"
                  disabled={sending}
                />
                <button type="submit" className="btn-primary flex-shrink-0" disabled={sending || !reply.trim()}>
                  {sending ? <Spinner size="sm" /> : 'Envoyer'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
