import { useState, useEffect, useRef, useCallback } from 'react';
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
  faPlus,
  faTrash,
  faPencil,
  faCheck,
  faTimes,
  faComments,
  faBars,
  faChevronLeft,
} from '@fortawesome/free-solid-svg-icons';

// ─── Helpers ─────────────────────────────────────────────────────────────────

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

function fmtRelative(value) {
  if (!value) return '';
  const d = new Date(value);
  const now = new Date();
  const diffMs = now - d;
  const diffMin = Math.floor(diffMs / 60000);
  const diffH = Math.floor(diffMin / 60);
  const diffD = Math.floor(diffH / 24);

  if (diffMin < 1) return "À l'instant";
  if (diffMin < 60) return `Il y a ${diffMin} min`;
  if (diffH < 24) return `Il y a ${diffH}h`;
  if (diffD === 1) return 'Hier';
  if (diffD < 7) return `Il y a ${diffD}j`;
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' });
}

function normalizeDbMessage(message) {
  return {
    id: message.id,
    role: message.sender_type === 'USER' ? 'user' : 'assistant',
    content: message.content,
    created_at: message.sent_at || message.created_at || new Date().toISOString(),
  };
}

function buildWelcome(userName) {
  return {
    id: 'welcome',
    role: 'assistant',
    content: `Bonjour${userName ? ` ${userName}` : ''} 👋\nJe suis l'Assistant IA UCAN. Je peux vous aider sur l'immigration, les études, les emplois et les services UCAN.`,
    created_at: new Date().toISOString(),
  };
}

// ─── ConversationItem ─────────────────────────────────────────────────────────

function ConversationItem({ conv, isActive, onSelect, onDelete, onRename }) {
  const [editing, setEditing] = useState(false);
  const [editVal, setEditVal] = useState(conv.title || 'Nouvelle conversation');
  const inputRef = useRef(null);

  useEffect(() => {
    if (editing) inputRef.current?.focus();
  }, [editing]);

  function handleRename() {
    const trimmed = editVal.trim();
    if (trimmed && trimmed !== (conv.title || '')) {
      onRename(conv.id, trimmed);
    }
    setEditing(false);
  }

  return (
    <div
      onClick={() => !editing && onSelect(conv)}
      className={`group relative flex cursor-pointer flex-col gap-1 rounded-2xl px-4 py-3 transition-all ${
        isActive
          ? 'bg-[#E71C24] text-white shadow-md'
          : 'hover:bg-[#F8F8FA] text-[#374151]'
      }`}
    >
      {editing ? (
        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
          <input
            ref={inputRef}
            value={editVal}
            onChange={(e) => setEditVal(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleRename();
              if (e.key === 'Escape') setEditing(false);
            }}
            className="flex-1 min-w-0 rounded-lg border border-[#E71C24] bg-white px-2 py-1 text-xs text-[#1F1F28] outline-none"
          />
          <button
            onClick={handleRename}
            className="shrink-0 text-green-600 hover:text-green-700"
          >
            <FontAwesomeIcon icon={faCheck} className="text-xs" />
          </button>
          <button
            onClick={() => setEditing(false)}
            className="shrink-0 text-[#9CA3AF] hover:text-[#374151]"
          >
            <FontAwesomeIcon icon={faTimes} className="text-xs" />
          </button>
        </div>
      ) : (
        <>
          <div className="flex items-start justify-between gap-2">
            <span className={`truncate text-sm font-medium leading-snug ${isActive ? 'text-white' : 'text-[#1F1F28]'}`}>
              {conv.title || 'Nouvelle conversation'}
            </span>

            {/* Unread badge */}
            {!isActive && conv.unread_count > 0 && (
              <span className="shrink-0 rounded-full bg-[#E71C24] px-1.5 py-0.5 text-[10px] font-bold text-white leading-none">
                {conv.unread_count}
              </span>
            )}
          </div>

          {conv.last_message && (
            <p className={`truncate text-xs leading-snug ${isActive ? 'text-red-100' : 'text-[#9CA3AF]'}`}>
              {conv.last_message}
            </p>
          )}

          <span className={`text-[10px] ${isActive ? 'text-red-200' : 'text-[#C4C4CC]'}`}>
            {fmtRelative(conv.updated_at)}
          </span>

          {/* Action buttons */}
          <div
            className={`absolute right-2 top-2 hidden items-center gap-1 group-hover:flex ${isActive ? 'flex' : ''}`}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => { setEditVal(conv.title || ''); setEditing(true); }}
              className={`rounded-lg p-1.5 transition ${
                isActive
                  ? 'text-red-200 hover:bg-red-700 hover:text-white'
                  : 'text-[#9CA3AF] hover:bg-[#ECECF1] hover:text-[#374151]'
              }`}
              title="Renommer"
            >
              <FontAwesomeIcon icon={faPencil} className="text-[10px]" />
            </button>
            <button
              onClick={() => onDelete(conv.id)}
              className={`rounded-lg p-1.5 transition ${
                isActive
                  ? 'text-red-200 hover:bg-red-700 hover:text-white'
                  : 'text-[#9CA3AF] hover:bg-red-50 hover:text-[#E71C24]'
              }`}
              title="Supprimer"
            >
              <FontAwesomeIcon icon={faTrash} className="text-[10px]" />
            </button>
          </div>
        </>
      )}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function AiAssistantPage() {
  const { user } = useAuth();
  const bottomRef = useRef(null);

  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');

  const [loadingConvs, setLoadingConvs] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [sending, setSending] = useState(false);
  const [creatingConv, setCreatingConv] = useState(false);
  const [error, setError] = useState('');

  // Mobile sidebar toggle
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // ── Scroll to bottom ─────────────────────────────────────────────────────
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  // ── Load conversations on mount ──────────────────────────────────────────
  useEffect(() => {
    loadConversations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Load conversations list ──────────────────────────────────────────────
  async function loadConversations() {
    setLoadingConvs(true);
    setError('');
    try {
      const r = await userApi.getAiConversations();
      if (r.ok) {
        const convs = r.data?.conversations || [];
        setConversations(convs);
        // Auto-select the most recent conversation if none active
        if (convs.length > 0 && !activeConv) {
          await selectConversation(convs[0]);
        } else if (convs.length === 0) {
          setMessages([buildWelcome(user?.name)]);
        }
      } else {
        setError(r.data?.error || 'Impossible de charger les conversations');
      }
    } catch {
      setError('Impossible de charger les conversations');
    } finally {
      setLoadingConvs(false);
    }
  }

  // ── Select a conversation and load its messages ──────────────────────────
  const selectConversation = useCallback(async (conv) => {
    setActiveConv(conv);
    setSidebarOpen(false);
    setLoadingMsgs(true);
    setError('');
    try {
      const r = await userApi.getAiMessages(conv.id);
      if (r.ok) {
        const dbMessages = Array.isArray(r.data?.messages)
          ? r.data.messages.map(normalizeDbMessage)
          : [];
        setMessages([buildWelcome(user?.name), ...dbMessages]);

        // Mark as read locally
        setConversations((prev) =>
          prev.map((c) => (c.id === conv.id ? { ...c, unread_count: 0 } : c))
        );
      } else {
        setMessages([buildWelcome(user?.name)]);
        setError(r.data?.error || 'Impossible de charger les messages');
      }
    } catch {
      setMessages([buildWelcome(user?.name)]);
      setError('Impossible de charger les messages');
    } finally {
      setLoadingMsgs(false);
    }
  }, [user]);

  // ── Create a new conversation ────────────────────────────────────────────
  async function createNewConversation() {
    if (creatingConv) return;
    setCreatingConv(true);
    setError('');
    try {
      const r = await userApi.createAiConversation();
      if (r.ok) {
        const newConv = r.data?.conversation;
        setConversations((prev) => [newConv, ...prev]);
        await selectConversation(newConv);
      } else {
        setError(r.data?.error || 'Impossible de créer une conversation');
      }
    } catch {
      setError('Impossible de créer une conversation');
    } finally {
      setCreatingConv(false);
    }
  }

  // ── Delete a conversation ────────────────────────────────────────────────
  async function deleteConversation(id) {
    try {
      const r = await userApi.deleteAiConversation(id);
      if (r.ok) {
        setConversations((prev) => {
          const remaining = prev.filter((c) => c.id !== id);
          // If deleted active conversation, switch to next
          if (activeConv?.id === id) {
            if (remaining.length > 0) {
              selectConversation(remaining[0]);
            } else {
              setActiveConv(null);
              setMessages([buildWelcome(user?.name)]);
            }
          }
          return remaining;
        });
      } else {
        setError(r.data?.error || 'Impossible de supprimer la conversation');
      }
    } catch {
      setError('Impossible de supprimer la conversation');
    }
  }

  // ── Rename a conversation ────────────────────────────────────────────────
  async function renameConversation(id, title) {
    try {
      const r = await userApi.renameAiConversation(id, { title });
      if (r.ok) {
        const updated = r.data?.conversation;
        setConversations((prev) =>
          prev.map((c) => (c.id === id ? { ...c, title: updated.title } : c))
        );
        if (activeConv?.id === id) {
          setActiveConv((prev) => ({ ...prev, title: updated.title }));
        }
      }
    } catch {
      // silent fail — UI already updated optimistically
    }
  }

  // ── Send a message ───────────────────────────────────────────────────────
  async function send(e) {
    e.preventDefault();
    const content = text.trim();
    if (!content || sending) return;

    // If no active conversation, create one first
    let conv = activeConv;
    if (!conv) {
      setCreatingConv(true);
      try {
        const r = await userApi.createAiConversation();
        if (r.ok) {
          conv = r.data?.conversation;
          setConversations((prev) => [conv, ...prev]);
          setActiveConv(conv);
        } else {
          setError('Impossible de créer une conversation');
          return;
        }
      } catch {
        setError('Impossible de créer une conversation');
        return;
      } finally {
        setCreatingConv(false);
      }
    }

    const tempId = `temp-user-${Date.now()}`;
    const tempUserMessage = {
      id: tempId,
      role: 'user',
      content,
      created_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, tempUserMessage]);
    setText('');
    setSending(true);
    setError('');

    try {
      const r = await userApi.sendAiMessage(conv.id, { content });

      if (!r.ok) {
        setMessages((prev) => prev.filter((m) => m.id !== tempId));
        setError(r.data?.error || "Erreur lors de l'envoi du message");
        return;
      }

      const userMsg = r.data?.user_message ? normalizeDbMessage(r.data.user_message) : null;
      const aiMsg = r.data?.ai_message ? normalizeDbMessage(r.data.ai_message) : null;

      setMessages((prev) => {
        const without = prev.filter((m) => m.id !== tempId);
        if (userMsg && aiMsg) return [...without, userMsg, aiMsg];
        if (aiMsg) return [...without, tempUserMessage, aiMsg];
        if (r.data?.reply) {
          return [
            ...without,
            tempUserMessage,
            {
              id: `temp-ai-${Date.now()}`,
              role: 'assistant',
              content: r.data.reply,
              created_at: new Date().toISOString(),
            },
          ];
        }
        return without;
      });

      // Update conversation preview in sidebar
      const autoTitle =
        !conv.title ? content.slice(0, 60) + (content.length > 60 ? '…' : '') : conv.title;

      setConversations((prev) =>
        prev.map((c) =>
          c.id === conv.id
            ? {
                ...c,
                title: autoTitle,
                last_message: r.data?.reply || aiMsg?.content || '',
                updated_at: new Date().toISOString(),
                unread_count: 0,
              }
            : c
        )
      );

      if (!conv.title) {
        setActiveConv((prev) => ({ ...prev, title: autoTitle }));
      }
    } catch {
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
      setError("L'assistant IA est momentanément indisponible.");
    } finally {
      setSending(false);
    }
  }

  function quickPrompt(prompt) {
    setText(prompt);
  }

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div
      className="min-h-screen bg-[#F8F8FA] p-4 md:p-6"
      style={{
        backgroundImage: "url('/background1.png')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        backgroundAttachment: 'fixed',
      }}
    >
      <div
        data-aos="zoom-in"
        data-aos-duration="1200"
        data-aos-delay="300"
        data-aos-once="true"
        className="mx-auto flex max-w-6xl flex-col"
      >
        {/* ── Header ──────────────────────────────────────────────────────── */}
        <div className="mb-4 rounded-3xl border border-[#ECECF1] bg-white px-6 py-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-col items-center w-full">
              <h1 className="text-2xl font-bold text-[#1F1F28] md:text-3xl">
                Assistant IA UCAN
              </h1>
              <p className="mt-1 text-sm text-[#6B7280] md:text-base">
                Posez vos questions sur le Canada, les études, l'immigration,
                les emplois et les services UCAN.
              </p>
            </div>
            <div className="flex h-10 w-full items-center justify-center">
              <img className="h-20" src="/public/fond.png" alt="" />
            </div>
          </div>
        </div>

        {/* ── Error ───────────────────────────────────────────────────────── */}
        {error && (
          <div className="mb-4">
            <Alert type="error" onClose={() => setError('')}>
              {error}
            </Alert>
          </div>
        )}

        {/* ── Quick prompts ────────────────────────────────────────────────── */}
        <div className="mb-4 flex flex-wrap gap-2">
          {[
            ['Je veux étudier au Canada', 'Étudier au Canada'],
            ['Je veux travailler au Canada', 'Travailler au Canada'],
            ["Je veux des informations sur l'immigration", 'Immigration'],
            ['Quels sont les services UCAN ?', 'Services UCAN'],
          ].map(([prompt, label]) => (
            <button
              key={label}
              type="button"
              onClick={() => quickPrompt(prompt)}
              className="rounded-full border border-[#ECECF1] bg-white px-4 py-2 text-sm text-[#374151] shadow-sm transition hover:border-[#E71C24] hover:text-[#E71C24]"
            >
              {label}
            </button>
          ))}
        </div>

        {/* ── Main layout: sidebar + chat ──────────────────────────────────── */}
        <div
          className="flex overflow-hidden rounded-3xl border border-[#ECECF1] bg-white shadow-sm"
          style={{ height: 'calc(100vh - 290px)', minHeight: '480px' }}
        >
          {/* ── Sidebar overlay on mobile ───────────────────────────────── */}
          {sidebarOpen && (
            <div
              className="fixed inset-0 z-20 bg-black/30 md:hidden"
              onClick={() => setSidebarOpen(false)}
            />
          )}

          {/* ── Sidebar ─────────────────────────────────────────────────── */}
          <aside
            className={`
              absolute z-30 md:static md:z-auto
              flex flex-col
              w-72 shrink-0
              border-r border-[#ECECF1] bg-[#FAFAFB]
              transition-transform duration-300
              ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
              h-full
            `}
          >
            {/* Sidebar header */}
            <div className="flex items-center justify-between border-b border-[#ECECF1] px-4 py-4">
              <div className="flex items-center gap-2">
                <FontAwesomeIcon icon={faComments} className="text-[#E71C24]" />
                <span className="text-sm font-semibold text-[#1F1F28]">
                  Conversations
                </span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={createNewConversation}
                  disabled={creatingConv}
                  title="Nouvelle conversation"
                  className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#E71C24] text-white transition hover:bg-[#bf1f25] disabled:opacity-60 shadow-sm"
                >
                  {creatingConv ? (
                    <Spinner size="sm" color="white" />
                  ) : (
                    <FontAwesomeIcon icon={faPlus} className="text-xs" />
                  )}
                </button>
                {/* Close sidebar on mobile */}
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-xl text-[#9CA3AF] hover:bg-[#ECECF1] md:hidden"
                >
                  <FontAwesomeIcon icon={faChevronLeft} className="text-xs" />
                </button>
              </div>
            </div>

            {/* Conversations list */}
            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {loadingConvs ? (
                <div className="flex justify-center py-8">
                  <Spinner color="black" size="sm" />
                </div>
              ) : conversations.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 px-4 text-center">
                  <div className="mb-2 text-3xl">💬</div>
                  <p className="text-xs text-[#9CA3AF]">Aucune conversation</p>
                  <button
                    onClick={createNewConversation}
                    className="mt-3 rounded-xl bg-[#E71C24] px-4 py-2 text-xs font-medium text-white hover:bg-[#bf1f25] transition"
                  >
                    Démarrer
                  </button>
                </div>
              ) : (
                conversations.map((conv) => (
                  <ConversationItem
                    key={conv.id}
                    conv={conv}
                    isActive={activeConv?.id === conv.id}
                    onSelect={selectConversation}
                    onDelete={deleteConversation}
                    onRename={renameConversation}
                  />
                ))
              )}
            </div>
          </aside>

          {/* ── Chat panel ──────────────────────────────────────────────── */}
          <div className="flex flex-1 flex-col min-w-0">
            {/* Chat header */}
            <div className="flex items-center gap-3 border-b border-[#ECECF1] px-5 py-4 shrink-0">
              {/* Mobile sidebar toggle */}
              <button
                onClick={() => setSidebarOpen(true)}
                className="flex h-8 w-8 items-center justify-center rounded-xl text-[#9CA3AF] hover:bg-[#ECECF1] md:hidden"
              >
                <FontAwesomeIcon icon={faBars} className="text-sm" />
              </button>

              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-sm shrink-0">
                <img
                  src="/logo.png"
                  alt="UCAN"
                  className="h-8 w-8 object-contain"
                />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h2 className="truncate text-sm font-semibold text-[#1F1F28]">
                    {activeConv?.title || 'Agent IA UCAN'}
                  </h2>
                  <FontAwesomeIcon
                    icon={faCircle}
                    className="text-[8px] text-green-500 shrink-0"
                  />
                </div>
                <p className="mt-0.5 text-xs text-[#6B7280]">
                  Réponse instantanée et orientation
                </p>
              </div>
<<<<<<< HEAD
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
=======
>>>>>>> fb0980300014a746460e07a27306e6ccbaf29897

              {/* New message button (desktop) */}
              <button
                onClick={createNewConversation}
                disabled={creatingConv}
                className="hidden md:flex items-center gap-2 rounded-xl border border-[#ECECF1] bg-white px-3 py-2 text-xs font-medium text-[#374151] shadow-sm transition hover:border-[#E71C24] hover:text-[#E71C24] disabled:opacity-60"
              >
                {creatingConv ? (
                  <Spinner size="sm" />
                ) : (
                  <FontAwesomeIcon icon={faPlus} />
                )}
                Nouveau message
              </button>
            </div>

            {/* Messages area */}
            <div
              className="flex-1 overflow-y-auto px-4 py-5 md:px-6"
              style={{
                backgroundImage: "url('/chat-bg.png')",
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'center',
                backgroundSize: 'contain',
              }}
            >
              {loadingMsgs ? (
                <div className="flex justify-center py-10">
                  <Spinner color="black" size="md" />
                </div>
              ) : !activeConv && conversations.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="mb-3 text-5xl">🤖</div>
                  <div className="mb-1 text-sm font-semibold text-[#374151]">
                    Bienvenue sur l'Assistant IA UCAN
                  </div>
                  <div className="mb-4 text-xs text-[#9CA3AF] max-w-xs">
                    Démarrez une nouvelle conversation pour poser vos questions.
                  </div>
                  <button
                    onClick={createNewConversation}
                    disabled={creatingConv}
                    className="flex items-center gap-2 rounded-2xl bg-[#E71C24] px-5 py-3 text-sm font-medium text-white shadow-sm hover:bg-[#bf1f25] transition disabled:opacity-60"
                  >
                    <FontAwesomeIcon icon={faPlus} />
                    Nouvelle conversation
                  </button>
                </div>
              ) : messages.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="mb-3 text-4xl">🤖</div>
                  <div className="mb-1 text-sm font-medium text-[#374151]">
                    Commencez votre échange avec l'assistant IA
                  </div>
                  <div className="text-xs text-[#9CA3AF]">Posez votre première question</div>
                </div>
              ) : (
                <div className="space-y-3">
                  {messages.map((m) => {
                    const mine = m.role === 'user';
                    return (
                      <div
                        key={m.id}
                        className={`flex items-end gap-2 ${mine ? 'justify-end' : 'justify-start'}`}
                      >
                        {!mine && (
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#E71C24] shadow-sm">
                            <FontAwesomeIcon icon={faRobot} className="text-xs" />
                          </div>
                        )}

                        <div
                          className={`flex max-w-[82%] flex-col md:max-w-[70%] ${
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
                            <p className="whitespace-pre-wrap break-words">{m.content}</p>
                          </div>
                          <div
                            className={`mt-1 flex items-center gap-2 px-1 text-[11px] ${
                              mine ? 'justify-end' : 'justify-start'
                            }`}
                          >
                            <span className="text-[#9CA3AF]">{fmtDateTime(m.created_at)}</span>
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
                    <div className="flex items-end justify-start gap-2">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#E71C24] shadow-sm">
                        <FontAwesomeIcon icon={faRobot} className="text-xs" />
                      </div>
                      <div className="rounded-2xl rounded-bl-md border border-[#ECECF1] bg-white px-4 py-3 shadow-sm">
                        <div className="flex items-center gap-2 text-sm text-[#6B7280]">
                          <Spinner size="sm" />
                          L'assistant réfléchit...
                        </div>
                      </div>
                    </div>
                  )}

                  <div ref={bottomRef} />
                </div>
              )}
            </div>

            {/* Input form */}
            <form
              onSubmit={send}
              className="border-t border-[#ECECF1] bg-white px-4 py-4 md:px-5 shrink-0"
            >
              <div className="flex items-end gap-3">
                <div className="flex-1">
                  <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        send(e);
                      }
                    }}
                    placeholder={
                      activeConv
                        ? 'Écrivez votre message...'
                        : 'Écrivez pour démarrer une nouvelle conversation...'
                    }
                    rows={1}
                    className="max-h-40 min-h-[52px] w-full resize-none rounded-2xl border border-[#ECECF1] bg-[#FAFAFB] px-4 py-3 text-sm text-[#1F1F28] outline-none transition focus:border-[#E71C24]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={sending || !text.trim()}
                  className="inline-flex h-[52px] items-center gap-2 rounded-2xl bg-[#E71C24] px-5 text-sm font-medium text-white shadow-sm transition hover:bg-[#bf1f25] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <FontAwesomeIcon icon={faPaperPlane} />
                  Envoyer
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}