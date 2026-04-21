import { useState, useEffect, useMemo, useRef } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { userApi } from '../../services/api';
import Alert from '../../components/Alert';
import Spinner from '../../components/Spinner';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faPaperPlane,
  faRobot,
  faUser,
  faCircle,
  faPenToSquare,
  faMessage,
  faBars,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';

export default function AiAssistantPage() {
  const { user } = useAuth();
  const bottomRef = useRef(null);

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [conversations, setConversations] = useState([]);
  const [currentConversationId, setCurrentConversationId] = useState(null);

  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');

  const [loadingConversations, setLoadingConversations] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [creatingConversation, setCreatingConversation] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const welcomeMessage = useMemo(
    () => ({
      id: 'welcome',
      role: 'assistant',
      content: `Bonjour ${user?.name ? user.name : ''} 👋
Je suis l’Assistant IA UCAN. Je peux vous aider sur l’immigration, les études, les emplois et les services UCAN.`,
      created_at: new Date().toISOString(),
    }),
    [user?.name]
  );

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loadingMessages, sending]);

  useEffect(() => {
    loadConversations();
  }, []);

  function fmtDateTime(value) {
    if (!value) return '';
    const d = new Date(value);
    return d.toLocaleString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  function fmtConversationDate(value) {
    if (!value) return '';
    const d = new Date(value);
    return d.toLocaleString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  function normalizeDbMessage(message) {
    return {
      id: message.id,
      role: message.sender_type === 'USER' ? 'user' : 'assistant',
      content: message.content,
      created_at: message.sent_at || message.created_at || new Date().toISOString(),
    };
  }

  function isUserMessage(message) {
    return message.role === 'user';
  }

  function getConversationTitle(conv) {
    const raw = String(conv?.title || '').trim();
    if (!raw) return 'Nouveau chat';
    return raw;
  }

  async function loadConversations(selectId = null) {
    setLoadingConversations(true);
    setError('');

    try {
      const r = await userApi.getAiConversations();

      if (!r.ok) {
        setError(r.data?.error || 'Impossible de charger les conversations');
        setConversations([]);
        setMessages([welcomeMessage]);
        setCurrentConversationId(null);
        return;
      }

      const list = Array.isArray(r.data?.conversations) ? r.data.conversations : [];
      setConversations(list);

      let nextId = selectId;

      if (!nextId && currentConversationId) {
        const exists = list.some((c) => Number(c.id) === Number(currentConversationId));
        if (exists) nextId = currentConversationId;
      }

      if (!nextId && list.length > 0) {
        nextId = list[0].id;
      }

      if (nextId) {
        await loadMessages(nextId);
      } else {
        setCurrentConversationId(null);
        setMessages([welcomeMessage]);
      }
    } catch (err) {
      setError('Impossible de charger les conversations');
      setConversations([]);
      setCurrentConversationId(null);
      setMessages([welcomeMessage]);
    } finally {
      setLoadingConversations(false);
    }
  }

  async function loadMessages(conversationId) {
    if (!conversationId) return;

    setLoadingMessages(true);
    setError('');

    try {
      const r = await userApi.getAiMessages(conversationId);

      if (!r.ok) {
        setError(r.data?.error || "Impossible de charger l'historique du chat");
        setMessages([welcomeMessage]);
        setCurrentConversationId(conversationId);
        return;
      }

      const dbMessages = Array.isArray(r.data?.messages)
        ? r.data.messages.map(normalizeDbMessage)
        : [];

      setCurrentConversationId(conversationId);
      setMessages(dbMessages.length ? dbMessages : [welcomeMessage]);
      setSidebarOpen(false);
    } catch (err) {
      setError("Impossible de charger l'historique du chat");
      setCurrentConversationId(conversationId);
      setMessages([welcomeMessage]);
    } finally {
      setLoadingMessages(false);
    }
  }

  async function handleNewChat() {
    if (creatingConversation || sending) return;

    setCreatingConversation(true);
    setError('');

    try {
      const r = await userApi.createAiConversation();

      if (!r.ok) {
        setError(r.data?.error || 'Impossible de créer une nouvelle conversation');
        return;
      }

      const newConversation = r.data?.conversation;
      if (!newConversation?.id) {
        setError('Conversation créée mais introuvable');
        return;
      }

      await loadConversations(newConversation.id);
      setText('');
      setSidebarOpen(false);
    } catch (err) {
      setError('Impossible de créer une nouvelle conversation');
    } finally {
      setCreatingConversation(false);
    }
  }

  async function send(e) {
    e.preventDefault();

    const content = text.trim();
    if (!content || sending) return;

    let conversationId = currentConversationId;

    if (!conversationId) {
      setCreatingConversation(true);

      try {
        const createRes = await userApi.createAiConversation();

        if (!createRes.ok) {
          setError(createRes.data?.error || 'Impossible de créer une conversation');
          return;
        }

        conversationId = createRes.data?.conversation?.id;

        if (!conversationId) {
          setError('Conversation invalide');
          return;
        }

        setCurrentConversationId(conversationId);
        setConversations((prev) => [createRes.data.conversation, ...prev]);
      } catch (err) {
        setError('Impossible de créer une conversation');
        return;
      } finally {
        setCreatingConversation(false);
      }
    }

    const tempUserMessage = {
      id: `temp-user-${Date.now()}`,
      role: 'user',
      content,
      created_at: new Date().toISOString(),
    };

    const hadOnlyWelcome =
      messages.length === 1 && String(messages[0]?.id) === 'welcome';

    setMessages((prev) =>
      hadOnlyWelcome ? [tempUserMessage] : [...prev, tempUserMessage]
    );
    setText('');
    setSending(true);
    setError('');

    try {
      const r = await userApi.sendAiMessage(conversationId, { content });

      if (!r.ok) {
        setMessages((prev) => prev.filter((m) => m.id !== tempUserMessage.id));
        setError(r.data?.error || "Erreur lors de l'envoi du message");
        return;
      }

      const userMessageFromApi = r.data?.user_message
        ? normalizeDbMessage(r.data.user_message)
        : null;

      const aiMessageFromApi = r.data?.ai_message
        ? normalizeDbMessage(r.data.ai_message)
        : null;

      setMessages((prev) => {
        const withoutTemp = prev.filter((m) => m.id !== tempUserMessage.id);

        if (userMessageFromApi && aiMessageFromApi) {
          return [...withoutTemp, userMessageFromApi, aiMessageFromApi];
        }

        if (aiMessageFromApi) {
          return [...withoutTemp, tempUserMessage, aiMessageFromApi];
        }

        if (r.data?.reply) {
          return [
            ...withoutTemp,
            tempUserMessage,
            {
              id: `temp-ai-${Date.now()}`,
              role: 'assistant',
              content: r.data.reply,
              created_at: new Date().toISOString(),
            },
          ];
        }

        return [...withoutTemp, tempUserMessage];
      });

      if (r.data?.conversation) {
        const updatedConv = r.data.conversation;

        setConversations((prev) => {
          const filtered = prev.filter((c) => Number(c.id) !== Number(updatedConv.id));
          return [updatedConv, ...filtered];
        });

        setCurrentConversationId(updatedConv.id);
      } else {
        await loadConversations(conversationId);
      }
    } catch (err) {
      setMessages((prev) => prev.filter((m) => m.id !== tempUserMessage.id));
      setError("L'assistant IA est momentanément indisponible.");
    } finally {
      setSending(false);
    }
  }

  const currentConversation = conversations.find(
    (c) => Number(c.id) === Number(currentConversationId)
  );

  return (
    <div
      className="h-full min-h-screen bg-[#F8F8FA] p-3 md:p-4"
      style={{
        backgroundImage: "url('/background1.png')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        backgroundAttachment: 'fixed',
      }}
    >
      <div className="mx-auto flex h-[calc(100vh-110px)] max-w-7xl gap-4">
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-30 bg-black/40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <aside
          className={`fixed left-0 top-0 z-40 h-full w-[290px] transform border-r border-[#ECECF1] bg-[#111318] text-white transition-transform duration-200 lg:static lg:z-0 lg:h-auto lg:translate-x-0 lg:rounded-[28px] lg:border lg:shadow-[0_10px_30px_rgba(0,0,0,0.10)] ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
              <div>
                <div className="text-sm font-semibold">Assistant IA UCAN</div>
                <div className="mt-1 text-xs text-white/60">Historique des chats</div>
              </div>

              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 text-white/70 hover:bg-white/10 lg:hidden"
              >
                <FontAwesomeIcon icon={faXmark} />
              </button>
            </div>

            <div className="p-3">
              <button
                type="button"
                onClick={handleNewChat}
                disabled={creatingConversation || sending}
                className="flex w-full items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <FontAwesomeIcon icon={faPenToSquare} />
                {creatingConversation ? 'Création...' : 'Nouveau chat'}
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-3 pb-3">
              {loadingConversations ? (
                <div className="flex justify-center py-8">
                  <Spinner color="white" size="md" />
                </div>
              ) : conversations.length === 0 ? (
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-white/70">
                  Aucun chat pour le moment.
                </div>
              ) : (
                <div className="space-y-2">
                  {conversations.map((conv) => {
                    const active =
                      Number(conv.id) === Number(currentConversationId);

                    return (
                      <button
                        key={conv.id}
                        type="button"
                        onClick={() => loadMessages(conv.id)}
                        className={`w-full rounded-2xl border px-3 py-3 text-left transition ${
                          active
                            ? 'border-[#E71C24] bg-[#E71C24]/15'
                            : 'border-white/10 bg-white/[0.04] hover:bg-white/[0.08]'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/10">
                            <FontAwesomeIcon icon={faMessage} className="text-xs" />
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="truncate text-sm font-medium text-white">
                              {getConversationTitle(conv)}
                            </div>
                            <div className="mt-1 text-[11px] text-white/50">
                              {fmtConversationDate(conv.updated_at || conv.created_at)}
                            </div>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </aside>

        <section className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-[28px] border border-[#ECECF1] bg-white shadow-[0_10px_30px_rgba(0,0,0,0.06)]">
          <div className="flex items-center justify-between border-b border-[#ECECF1] px-4 py-4 md:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-[#ECECF1] text-[#1F1F28] hover:bg-[#F8F8FA] lg:hidden"
              >
                <FontAwesomeIcon icon={faBars} />
              </button>

              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E71C24]/10 text-[#E71C24]">
                <FontAwesomeIcon icon={faRobot} />
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="truncate text-base font-bold text-[#1F1F28] md:text-lg">
                    {currentConversation
                      ? getConversationTitle(currentConversation)
                      : 'Assistant IA UCAN'}
                  </h1>
                  <FontAwesomeIcon
                    icon={faCircle}
                    className="text-[8px] text-green-500"
                  />
                </div>
                <p className="mt-0.5 text-xs text-[#6B7280] md:text-sm">
                  Réponse instantanée et orientation
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleNewChat}
              disabled={creatingConversation || sending}
              className="hidden rounded-2xl border border-[#ECECF1] px-4 py-2 text-sm font-semibold text-[#1F1F28] transition hover:bg-[#F8F8FA] md:inline-flex"
            >
              {creatingConversation ? 'Création...' : 'Nouveau chat'}
            </button>
          </div>

          {error && (
             <div className="border-b border-[#ECECF1] px-4 py-3 md:px-6">
              <Alert type="error" onClose={() => setError('')}>
                {error}
              </Alert>
            </div>
          )}

          <div
            className="flex-1 overflow-y-auto px-4 py-5 md:px-6"
            style={{
              backgroundImage: "url('/chat-bg.png')",
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'center',
              backgroundSize: 'contain',
            }}
          >
            {loadingMessages ? (
              <div className="flex justify-center py-10">
                <Spinner color="black" size="md" />
              </div>
            ) : messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <div className="mb-3 text-4xl">🤖</div>
                <div className="mb-1 text-sm font-medium text-[#374151]">
                  Commencez votre échange avec l’assistant IA
                </div>
                <div className="text-xs text-[#9CA3AF]">
                  Posez votre première question
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {messages.map((m) => {
                  const mine = isUserMessage(m);

                  return (
                    <div
                      key={m.id}
                      className={`flex items-end gap-2 ${
                        mine ? 'justify-end' : 'justify-start'
                      }`}
                    >
                      {!mine && (
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#E71C24] shadow-sm">
                          <FontAwesomeIcon icon={faRobot} className="text-xs" />
                        </div>
                      )}

                      <div
                        className={`flex max-w-[85%] flex-col md:max-w-[72%] ${
                          mine ? 'items-end' : 'items-start'
                        }`}
                      >
                        <div
                          className={`rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
                            mine
                              ? 'rounded-br-md bg-[#E71C24] text-white'
                              : 'rounded-bl-md border border-[#ECECF1] bg-white text-[#1F1F28]'
                          }`}
                        >
                          <p className="whitespace-pre-wrap break-words">
                            {m.content}
                          </p>
                        </div>

                        <div
                          className={`mt-1 flex items-center gap-2 px-1 text-[11px] ${
                            mine ? 'justify-end' : 'justify-start'
                          }`}
                        >
                          <span className="text-[#9CA3AF]">
                            {fmtDateTime(m.created_at)}
                          </span>
                        </div>
                      </div>

                      {mine && (
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-50 text-[#E71C24] shadow-sm">
                          <FontAwesomeIcon icon={faUser} className="text-xs" />
                        </div>
                      )}
                    </div>
                  );
                })}

                {sending && (
                  <div className="flex items-end gap-2">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#E71C24] shadow-sm">
                      <FontAwesomeIcon icon={faRobot} className="text-xs" />
                    </div>

                    <div className="rounded-2xl rounded-bl-md border border-[#ECECF1] bg-white px-4 py-3 text-sm text-[#6B7280] shadow-sm">
                      UCAN réfléchit...
                    </div>
                  </div>
                )}

                <div ref={bottomRef} />
              </div>
            )}
          </div>

          <form
            onSubmit={send}
            className="border-t border-[#ECECF1] bg-white px-4 py-4 md:px-6"
          >
            <div className="flex items-end gap-3">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Écrivez votre message..."
                rows={1}
                disabled={sending}
                className="max-h-40 min-h-[52px] flex-1 resize-y rounded-2xl border border-[#ECECF1] px-4 py-3 text-sm text-[#1F1F28] outline-none transition placeholder:text-[#9CA3AF] focus:border-[#E71C24]"
              />

              <button
                type="submit"
                disabled={!text.trim() || sending}
                className="inline-flex h-[52px] w-[52px] items-center justify-center rounded-2xl bg-[#E71C24] text-white shadow-sm transition hover:bg-[#BF1F25] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <FontAwesomeIcon icon={faPaperPlane} />
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}