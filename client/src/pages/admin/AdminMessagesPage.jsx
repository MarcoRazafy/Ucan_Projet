import { useState, useEffect, useCallback, useRef } from 'react';
import { adminApi } from '../../services/api';
import { fmtDateTime, timeAgo } from '../../utils/helpers';
import Spinner from '../../components/Spinner';
import EmptyState from '../../components/EmptyState';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faComments,
  faPaperPlane,
  faMagnifyingGlass,
  faEnvelope,
  faCircle,
  faUser,
} from '@fortawesome/free-solid-svg-icons';

export default function AdminMessagesPage() {
  const [convs, setConvs] = useState([]);
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [reply, setReply] = useState('');
  const [search, setSearch] = useState('');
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

  useEffect(() => {
    loadConvs();
  }, [loadConvs]);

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

    if (r.ok) {
      setReply('');
      const r2 = await adminApi.getConvMessages(selected.id);
      if (r2.ok) setMessages(r2.data.messages || []);
      loadConvs();
    }

    setSending(false);
  }

  const filteredConvs = convs.filter((c) => {
    const q = search.toLowerCase();
    return (
      (c.user_name || '').toLowerCase().includes(q) ||
      (c.user_email || '').toLowerCase().includes(q) ||
      (c.last_message || '').toLowerCase().includes(q)
    );
  });

  function getInitial(name) {
    return name?.charAt(0)?.toUpperCase() || '?';
  }

  return (
    <div className="min-h-screen bg-[#F8F8FA] p-4 md:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Header */}
        <div className="rounded-3xl border border-[#ECECF1] bg-white px-6 py-6 shadow-sm md:px-8">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-[#1F1F28]">
                Messagerie administrateur
              </h1>
              <p className="mt-2 text-sm md:text-base text-[#6B7280]">
                Gérez les conversations avec les membres de la plateforme UCAN.
              </p>
            </div>

            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50">
              <FontAwesomeIcon icon={faComments} className="text-xl text-[#E71C24]" />
            </div>
          </div>
        </div>

        {/* Main chat layout */}
        <div className="grid min-h-[680px] grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Left panel */}
          <div className="overflow-hidden rounded-3xl border border-[#ECECF1] bg-white shadow-sm">
            <div className="border-b border-[#ECECF1] px-5 py-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-[#1F1F28]">
                    Conversations
                  </h2>
                  <p className="text-sm text-[#6B7280]">
                    {filteredConvs.length} conversation(s)
                  </p>
                </div>
              </div>

              <div className="relative mt-4">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-[#9CA3AF]">
                  <FontAwesomeIcon icon={faMagnifyingGlass} />
                </span>
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Rechercher un message..."
                  className="w-full rounded-2xl border border-[#E5E7EB] bg-white py-2.5 pl-10 pr-4 text-sm text-[#1F1F28] outline-none transition focus:border-[#E71C24]"
                />
              </div>
            </div>

            <div className="max-h-[560px] overflow-y-auto">
              {loading ? (
                <div className="flex justify-center py-10">
                  <Spinner color="black" size="sm" />
                </div>
              ) : filteredConvs.length === 0 ? (
                <div className="py-10">
                  <EmptyState
                    icon="💬"
                    title="Aucune conversation"
                    sub="Aucune conversation disponible pour le moment"
                  />
                </div>
              ) : (
                filteredConvs.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => selectConv(c)}
                    className={`flex w-full items-start gap-3 border-b border-[#F3F4F6] px-4 py-4 text-left transition ${
                      selected?.id === c.id
                        ? 'bg-red-50'
                        : 'bg-white hover:bg-[#FAFAFB]'
                    }`}
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#E71C24] text-sm font-bold text-white">
                      {getInitial(c.user_name)}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-[#1F1F28]">
                            {c.user_name || 'Utilisateur'}
                          </div>
                          <div className="truncate text-xs text-[#6B7280]">
                            {c.user_email || '—'}
                          </div>
                        </div>

                        <div className="shrink-0 text-[11px] text-[#9CA3AF]">
                          {timeAgo(c.updated_at || c.created_at)}
                        </div>
                      </div>

                      <div className="mt-1 truncate text-sm text-[#6B7280]">
                        {c.last_message || 'Aucun message'}
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Right panel */}
          <div className="lg:col-span-2 overflow-hidden rounded-3xl border border-[#ECECF1] bg-white shadow-sm">
            {!selected ? (
              <div className="flex h-full min-h-[680px] items-center justify-center">
                <EmptyState
                  icon="💬"
                  title="Sélectionnez une conversation"
                  sub="Cliquez sur un utilisateur pour afficher les messages"
                />
              </div>
            ) : (
              <div className="flex h-full min-h-[680px] flex-col">
                {/* Chat header */}
                <div className="flex items-center gap-3 border-b border-[#ECECF1] px-5 py-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#E71C24] text-sm font-bold text-white">
                    {getInitial(selected.user_name)}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="truncate text-sm font-semibold text-[#1F1F28]">
                        {selected.user_name || 'Utilisateur'}
                      </h3>
                      <FontAwesomeIcon
                        icon={faCircle}
                        className="text-[8px] text-green-500"
                      />
                    </div>

                    <div className="mt-1 flex items-center gap-2 text-xs text-[#6B7280]">
                      <FontAwesomeIcon icon={faEnvelope} className="text-[11px]" />
                      <span className="truncate">{selected.user_email || '—'}</span>
                    </div>
                  </div>
                </div>

                {/* Messages area */}
                <div className="flex-1 overflow-y-auto bg-[#F8F8FA] px-4 py-5 md:px-6">
                  {msgLoading ? (
                    <div className="flex justify-center py-10">
                      <Spinner color="black" size="sm" />
                    </div>
                  ) : messages.length === 0 ? (
                    <div className="flex h-full items-center justify-center">
                      <div className="text-sm text-[#6B7280]">
                        Aucun message dans cette conversation
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {messages.map((m) => {
                        const isAdmin =
                          m.sender_role === 'admin' ||
                          m.sender_type === 'ADMIN' ||
                          m.sender_type === 'admin';

                        return (
                          <div
                            key={m.id}
                            className={`flex items-end gap-2 ${
                              isAdmin ? 'justify-end' : 'justify-start'
                            }`}
                          >
                            {!isAdmin && (
                              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#E71C24] shadow-sm">
                                <FontAwesomeIcon icon={faUser} className="text-xs" />
                              </div>
                            )}

                            <div
                              className={`max-w-[82%] md:max-w-[70%] ${
                                isAdmin ? 'items-end' : 'items-start'
                              } flex flex-col`}
                            >
                              <div
                                className={`rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
                                  isAdmin
                                    ? 'bg-[#E71C24] text-white rounded-br-md'
                                    : 'bg-white text-[#1F1F28] border border-[#ECECF1] rounded-bl-md'
                                }`}
                              >
                                <p className="whitespace-pre-wrap break-words">
                                  {m.content}
                                </p>
                              </div>

                              <span className="mt-1 px-1 text-[11px] text-[#9CA3AF]">
                                {fmtDateTime(m.created_at)}
                              </span>
                            </div>

                            {isAdmin && (
                              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-50 text-[#E71C24] shadow-sm">
                                <FontAwesomeIcon icon={faUser} className="text-xs" />
                              </div>
                            )}
                          </div>
                        );
                      })}
                      <div ref={bottomRef} />
                    </div>
                  )}
                </div>

                {/* Reply area */}
                <form
                  onSubmit={sendReply}
                  className="border-t border-[#ECECF1] bg-white px-4 py-4 md:px-5"
                >
                  <div className="flex items-end gap-3">
                    <div className="flex-1">
                      <textarea
                        value={reply}
                        onChange={(e) => setReply(e.target.value)}
                        placeholder="Écrire une réponse..."
                        rows={1}
                        className="min-h-[48px] w-full resize-none rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB] px-4 py-3 text-sm text-[#1F1F28] outline-none transition focus:border-[#E71C24]"
                        disabled={sending}
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={sending || !reply.trim()}
                      className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#E71C24] px-5 text-sm font-semibold text-white transition hover:bg-[#BF1F25] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {sending ? (
                        <Spinner size="sm" />
                      ) : (
                        <>
                          <FontAwesomeIcon icon={faPaperPlane} />
                          Envoyer
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}