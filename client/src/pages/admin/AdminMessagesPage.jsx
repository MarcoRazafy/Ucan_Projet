import { useState, useEffect, useCallback, useRef } from 'react';
import { adminApi } from '../../services/api';
import { fmtDateTime, timeAgo } from '../../utils/helpers';
import Spinner from '../../components/Spinner';
import EmptyState from '../../components/EmptyState';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faComments,
  faPaperPlane,
  faEnvelopeOpenText,
  faCircle,
  faCheck,
  faCheckDouble,
  faUser,
  faUserTie,
} from '@fortawesome/free-solid-svg-icons';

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

  useEffect(() => {
    loadConvs();

    const interval = setInterval(() => {
      loadConvs();
    }, 5000);

    const handleFocus = () => {
      loadConvs();
    };

    window.addEventListener('focus', handleFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', handleFocus);
    };
  }, [loadConvs]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

    useEffect(() => {
      if (!selected?.id) return;

      const loadSelectedMessages = async () => {
        const r = await adminApi.getConvMessages(selected.id);

        if (r.ok) {
          setMessages(r.data.messages || []);
        }
      };

      loadSelectedMessages();

      const interval = setInterval(() => {
        loadSelectedMessages();
      }, 6000);

      const handleFocus = () => {
        loadSelectedMessages();
      };

      window.addEventListener('focus', handleFocus);

      return () => {
        clearInterval(interval);
        window.removeEventListener('focus', handleFocus);
      };
    }, [selected?.id]);






  async function selectConv(conv) {
    setSelected(conv);
    setMsgLoading(true);

    const r = await adminApi.getConvMessages(conv.id);
    if (r.ok) {
      setMessages(r.data.messages || []);
    }

    setMsgLoading(false);

    // Si ton backend a un endpoint pour marquer la conversation comme lue côté admin,
    // tu peux l'ajouter ici, par exemple :
    // await adminApi.markConversationAsRead(conv.id);
    // loadConvs();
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

  function getIsAdminMessage(message) {
    // Compatibilité selon ton backend
    if (message.sender_role) return message.sender_role === 'admin';
    if (message.sender_type) return message.sender_type === 'ADMIN';
    return false;
  }

  function getReadStatus(message) {
    const isAdmin = getIsAdminMessage(message);

    // Si message admin -> on regarde s'il est lu par le user
    if (isAdmin) {
      return !!message.is_read_by_user;
    }

    // Si message user -> on regarde s'il est lu par admin
    return !!message.is_read_by_admin;
  }

  function getReadLabel(message) {
    return getReadStatus(message) ? 'Lu' : 'Non lu';
  }

  function getConversationUnreadCount(conv) {
    return conv.unread_count || conv.unread || 0;
  }

  return (
    <div className="min-h-screen bg-[#F8F8FA] p-4 md:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Header */}
        <div className="rounded-3xl border border-[#ECECF1] bg-white px-6 py-6 shadow-sm md:px-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-[#1F1F28]">
                Messagerie admin
              </h1>
              <p className="mt-2 text-sm md:text-base text-[#6B7280]">
                Gérez les conversations avec les utilisateurs de la plateforme UCAN.
              </p>
            </div>

            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50">
              <FontAwesomeIcon icon={faComments} className="text-xl text-[#E71C24]" />
            </div>
          </div>
        </div>

        {/* Main layout */}
        <div className="grid min-h-[680px] grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Sidebar conversations */}
          <div className="flex flex-col overflow-hidden rounded-3xl border border-[#ECECF1] bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-[#ECECF1] px-5 py-4">
              <div>
                <h2 className="text-lg font-semibold text-[#1F1F28]">Conversations</h2>
                <p className="text-sm text-[#6B7280]">{convs.length} conversation(s)</p>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50">
                <FontAwesomeIcon icon={faEnvelopeOpenText} className="text-[#E71C24]" />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              {loading ? (
                <div className="flex justify-center py-10">
                  <Spinner color="black" size="sm" />
                </div>
              ) : convs.length === 0 ? (
                <div className="py-10">
                  <EmptyState
                    icon="💬"
                    title="Aucune conversation"
                    sub="Aucun échange utilisateur pour le moment"
                  />
                </div>
              ) : (
                convs.map((c) => {
                  const unread = getConversationUnreadCount(c);

                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => selectConv(c)}
                      className={`w-full border-b border-[#F3F4F6] px-4 py-4 text-left transition ${
                        selected?.id === c.id ? 'bg-red-50' : 'hover:bg-[#FAFAFB]'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#E71C24] text-sm font-bold text-white">
                          {c.user_name?.charAt(0)?.toUpperCase() || '?'}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <div className="truncate text-sm font-semibold text-[#1F1F28]">
                              {c.user_name || 'Utilisateur'}
                            </div>
                            <div className="shrink-0 text-[11px] text-[#9CA3AF]">
                              {timeAgo(c.updated_at || c.created_at)}
                            </div>
                          </div>

                          <div className="mt-1 truncate text-xs text-[#6B7280]">
                            {c.last_message || 'Aucun message'}
                          </div>

                          <div className="mt-2 flex items-center justify-between gap-2">
                            <span className="text-[11px] text-[#9CA3AF]">
                              {c.user_email || '—'}
                            </span>

                            {unread > 0 && (
                              <span className="inline-flex min-w-[22px] items-center justify-center rounded-full bg-[#E71C24] px-2 py-1 text-[11px] font-semibold text-white">
                                {unread}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Chat panel */}
          <div className="lg:col-span-2 flex flex-col overflow-hidden rounded-3xl border border-[#ECECF1] bg-white shadow-sm">
            {!selected ? (
              <div className="flex flex-1 items-center justify-center">
                <EmptyState
                  icon="💬"
                  title="Sélectionnez une conversation"
                  sub="Choisissez un utilisateur pour afficher l’historique des messages"
                />
              </div>
            ) : (
              <>
                {/* Chat header */}
                <div className="flex items-center justify-between border-b border-[#ECECF1] px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#E71C24] text-sm font-bold text-white">
                      {selected.user_name?.charAt(0)?.toUpperCase() || '?'}
                    </div>

                    <div>
                      <div className="text-sm font-semibold text-[#1F1F28]">
                        {selected.user_name || 'Utilisateur'}
                      </div>
                      <div className="text-xs text-[#6B7280]">
                        {selected.user_email || 'Email non disponible'}
                      </div>
                    </div>
                  </div>

                  <div className="hidden rounded-xl bg-[#F9FAFB] px-3 py-2 text-xs text-[#6B7280] sm:block">
                    Conversation active
                  </div>
                </div>

                {/* Messages */}
                <div
                  className="flex-1 overflow-y-auto bg-[#FCFCFD] px-4 py-5 md:px-6"
                  style={{ minHeight: 380, maxHeight: 520 }}
                >
                  {msgLoading ? (
                    <div className="flex justify-center py-10">
                      <Spinner color="black" size="sm" />
                    </div>
                  ) : messages.length === 0 ? (
                    <div className="flex h-full items-center justify-center">
                      <div className="text-sm text-[#9CA3AF]">
                        Aucun message dans cette conversation
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {messages.map((m) => {
                        const isAdmin = getIsAdminMessage(m);
                        const isRead = getReadStatus(m);

                        return (
                          <div
                            key={m.id}
                            className={`flex ${isAdmin ? 'justify-end' : 'justify-start'}`}
                          >
                            <div
                              className={`max-w-[85%] sm:max-w-[70%] ${
                                isAdmin ? 'items-end' : 'items-start'
                              } flex flex-col`}
                            >
                              <div
                                className={`rounded-2xl px-4 py-3 text-sm leading-6 shadow-sm ${
                                  isAdmin
                                    ? 'bg-[#E71C24] text-white rounded-br-md'
                                    : 'bg-white text-[#1F1F28] border border-[#ECECF1] rounded-bl-md'
                                }`}
                              >
                                <div className="mb-2 flex items-center gap-2 text-[11px] opacity-80">
                                  <FontAwesomeIcon
                                    icon={isAdmin ? faUserTie : faUser}
                                    className={isAdmin ? 'text-white/80' : 'text-[#9CA3AF]'}
                                  />
                                  
                                  <span>{isAdmin ? 'Admin' : selected.user_name || 'Utilisateur'}</span>
                                </div>

                                <p className="whitespace-pre-wrap break-words">{m.content}</p>
                              </div>

                              <div
                                className={`mt-1 flex items-center gap-2 px-1 text-[11px] ${
                                  isAdmin ? 'text-right text-[#9CA3AF]' : 'text-left text-[#9CA3AF]'
                                }`}
                              >
                                <span>{fmtDateTime(m.created_at || m.sent_at)}</span>

                                <span className="inline-flex items-center gap-1">
                                  {isRead ? (
                                    <>
                                      <FontAwesomeIcon
                                        icon={faCheckDouble}
                                        className="text-green-600"
                                      />
                                      <span className="text-green-600">Lu</span>
                                    </>
                                  ) : (
                                    <>
                                      <FontAwesomeIcon
                                        icon={faCheck}
                                        className="text-[#9CA3AF]"
                                      />
                                      <span>Non lu</span>
                                    </>
                                  )}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                      <div ref={bottomRef} />
                    </div>
                  )}
                </div>

                {/* Reply form */}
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
                        rows={2}
                        disabled={sending}
                        className="w-full resize-none rounded-2xl border border-[#E5E7EB] bg-[#FCFCFD] px-4 py-3 text-sm text-[#1F1F28] outline-none transition focus:border-[#E71C24]"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={sending || !reply.trim()}
                      className="inline-flex h-[50px] items-center gap-2 rounded-2xl bg-[#E71C24] px-5 text-sm font-semibold text-white transition hover:bg-[#BF1F25] disabled:cursor-not-allowed disabled:opacity-60"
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
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}