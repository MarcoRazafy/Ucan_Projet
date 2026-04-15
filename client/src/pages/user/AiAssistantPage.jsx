import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { userApi } from '../../services/api';
import Alert from '../../components/Alert';
import Spinner from '../../components/Spinner';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import loadingGif from "/public/GIFsalut.gif";
import {
  faPaperPlane,
  faRobot,
  faUser,
  faCircle,
} from '@fortawesome/free-solid-svg-icons';

export default function AiAssistantPage() {
  const { user } = useAuth();
  const bottomRef = useRef(null);

  const welcomeMessage = {
    id: 'welcome',
    role: 'assistant',
    content: `Bonjour ${user?.name ? user.name : ''} 👋
Je suis l’Assistant IA UCAN. Je peux vous aider sur l’immigration, les études, les emplois et les services UCAN.`,
    created_at: new Date().toISOString(),
  };

  const [messages, setMessages] = useState([welcomeMessage]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    loadMessages();
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  function normalizeDbMessage(message) {
    return {
      id: message.id,
      role: message.sender_type === 'USER' ? 'user' : 'assistant',
      content: message.content,
      created_at: message.sent_at || message.created_at || new Date().toISOString(),
    };
  }

  function addMessage(message) {
    setMessages((prev) => [...prev, message]);
  }

  function isUserMessage(message) {
    return message.role === 'user';
  }

  function quickPrompt(prompt) {
    setText(prompt);
  }

  async function loadMessages() {
    setLoading(true);
    setError('');

    try {
      const r = await userApi.getAiMessages();

      if (r.ok) {
        const dbMessages = Array.isArray(r.data?.messages)
          ? r.data.messages.map(normalizeDbMessage)
          : [];

        setMessages([welcomeMessage, ...dbMessages]);
      } else {
        setMessages([welcomeMessage]);
        setError(r.data?.error || "Impossible de charger l'historique de l'assistant IA");
      }
    } catch (err) {
      setMessages([welcomeMessage]);
      setError("Impossible de charger l'historique de l'assistant IA");
    } finally {
      setLoading(false);
    }
  }

  async function send(e) {
    e.preventDefault();

    const content = text.trim();
    if (!content || sending) return;

    const tempUserMessage = {
      id: `temp-user-${Date.now()}`,
      role: 'user',
      content,
      created_at: new Date().toISOString(),
    };

    addMessage(tempUserMessage);
    setText('');
    setSending(true);
    setError('');

    try {
      const r = await userApi.sendAiMessage({ content });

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

        return withoutTemp;
      });
    } catch (err) {
      setMessages((prev) => prev.filter((m) => m.id !== tempUserMessage.id));
      setError("L'assistant IA est momentanément indisponible.");
    } finally {
      setSending(false);
    }
  }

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
        className="mx-auto flex max-w-5xl flex-col"
      >
        <div className="mb-6 rounded-3xl border border-[#ECECF1] bg-white px-6 py-6 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className='w-full flex flex-col items-center'>
              <h1 className="text-2xl font-bold text-[#1F1F28] md:text-3xl">
                Assistant IA UCAN
              </h1>
              <p className="mt-2 text-sm text-[#6B7280] md:text-base">
                Posez vos questions sur le Canada, les études, l’immigration,
                les emplois et les services UCAN.
              </p>
            </div>

            <div className="flex h-10 w-full items-center justify-center">
              <img className='h-20' src="/public/fond.png" alt="" />
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-4">
            <Alert type="error" onClose={() => setError('')}>
              {error}
            </Alert>
          </div>
        )}

        <div className="mb-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => quickPrompt('Je veux étudier au Canada')}
            className="rounded-full border border-[#ECECF1] bg-white px-4 py-2 text-sm text-[#374151] shadow-sm transition hover:border-[#E71C24] hover:text-[#E71C24]"
          >
            Étudier au Canada
          </button>

          <button
            type="button"
            onClick={() => quickPrompt('Je veux travailler au Canada')}
            className="rounded-full border border-[#ECECF1] bg-white px-4 py-2 text-sm text-[#374151] shadow-sm transition hover:border-[#E71C24] hover:text-[#E71C24]"
          >
            Travailler au Canada
          </button>

          <button
            type="button"
            onClick={() => quickPrompt("Je veux des informations sur l'immigration")}
            className="rounded-full border border-[#ECECF1] bg-white px-4 py-2 text-sm text-[#374151] shadow-sm transition hover:border-[#E71C24] hover:text-[#E71C24]"
          >
            Immigration
          </button>

          <button
            type="button"
            onClick={() => quickPrompt('Quels sont les services UCAN ?')}
            className="rounded-full border border-[#ECECF1] bg-white px-4 py-2 text-sm text-[#374151] shadow-sm transition hover:border-[#E71C24] hover:text-[#E71C24]"
          >
            Services UCAN
          </button>
        </div>

        <div
          className="overflow-hidden rounded-3xl border border-[#ECECF1] bg-white shadow-sm"
          style={{ height: 'calc(100vh - 260px)' }}
        >
          <div className="flex items-center gap-3 border-b border-[#ECECF1] px-5 py-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-sm">
              <img src="/logo.png" alt="UCAN" className="h-8 w-8 object-contain" />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h2 className="truncate text-sm font-semibold text-[#1F1F28]">
                  Agent IA UCAN
                </h2>
                <FontAwesomeIcon
                  icon={faCircle}
                  className="text-[8px] text-green-500"
                />
              </div>

              <p className="mt-1 text-xs text-[#6B7280]">
                Réponse instantanée et orientation
              </p>
            </div>
          </div>

          <div className="flex h-[calc(100%-73px)] flex-col">
            <div
              className="flex-1 overflow-y-auto px-4 py-5 md:px-6"
              style={{
                backgroundImage: "url('/chat-bg.png')",
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'center',
                backgroundSize: 'contain',
              }}
            >
              {loading ? (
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
                        className={`flex items-end gap-2 ${mine ? 'justify-end' : 'justify-start'
                          }`}
                      >
                        {!mine && (
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#E71C24] shadow-sm">
                            <FontAwesomeIcon icon={faRobot} className="text-xs" />
                          </div>
                        )}

                        <div
                          className={`flex max-w-[82%] flex-col md:max-w-[70%] ${mine ? 'items-end' : 'items-start'
                            }`}
                        >
                          <div
                            className={`rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${mine
                                ? 'rounded-br-md bg-[#E71C24] text-white'
                                : 'rounded-bl-md border border-[#ECECF1] bg-white text-[#1F1F28]'
                              }`}
                          >
                            <p className="whitespace-pre-wrap break-words">
                              {m.content}
                            </p>
                          </div>

                          <div
                            className={`mt-1 flex items-center gap-2 px-1 text-[11px] ${mine ? 'justify-end' : 'justify-start'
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
                    <div className="flex items-end justify-start gap-2">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#E71C24] shadow-sm">
                        <FontAwesomeIcon icon={faRobot} className="text-xs" />
                      </div>

                      <div className="rounded-2xl rounded-bl-md border border-[#ECECF1] bg-white px-4 py-3 shadow-sm">
                        <div className="flex items-center gap-2 text-sm text-[#6B7280]">
                          <Spinner size="sm" />
                          L’assistant réfléchit...
                        </div>
                      </div>
                    </div>
                  )}

                  <div ref={bottomRef} />
                </div>
              )}
            </div>

            <form
              onSubmit={send}
              className="border-t border-[#ECECF1] bg-white px-4 py-4 md:px-5"
            >
              <div className="flex items-end gap-3">
                <div className="flex-1">
                  <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault(); // Empêche le saut de ligne
                        send(e); // Appelle la fonction d'envoi
                      }
                    }}
                    placeholder="Écrivez votre message..."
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