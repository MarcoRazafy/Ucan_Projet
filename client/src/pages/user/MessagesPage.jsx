import { useState, useEffect, useRef, useCallback } from 'react';
import { userApi } from '../../services/api';
import { fmtDateTime } from '../../utils/helpers';
import { useAuth } from '../../contexts/AuthContext';
import Alert from '../../components/Alert';
import Spinner from '../../components/Spinner';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faPaperPlane,
  faUser,
  faCircle,
  faCheck,
  faCheckDouble,
  faEnvelope,
} from '@fortawesome/free-solid-svg-icons';

export default function MessagesPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef(null);

  

  const loadMessages = useCallback(async () => {
    const r = await userApi.getMessages();

    if (r.ok) {
      setMessages(r.data.messages || []);
      setError('');
    } else {
      setError(r.data?.error || 'Impossible de charger la conversation');
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    loadMessages();

    const interval = setInterval(() => {
      loadMessages();
    }, 4000);

    const handleFocus = () => {
      loadMessages();
    };

    window.addEventListener('focus', handleFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', handleFocus);
    };
  }, [loadMessages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function send(e) {
    e.preventDefault();
    if (!text.trim()) return;

    setSending(true);
    const r = await userApi.sendMessage({ content: text.trim() });

    if (r.ok) {
      setText('');
      await loadMessages();
    } else {
      setError(r.data?.error || "Erreur lors de l'envoi");
    }

    setSending(false);
  }

  function isUserMessage(m) {
    return (
      m.sender_role === 'user' ||
      m.sender_type === 'USER' ||
      m.sender_type === 'user'
    );
  }

  function isReadByUser(m) {
    return Boolean(
      m.is_read_by_user ??
      m.isReadByUser ??
      m.read_by_user ??
      m.readByUser ??
      false
    );
  }

  function isReadByAdmin(m) {
    return Boolean(
      m.is_read_by_admin ??
      m.isReadByAdmin ??
      m.read_by_admin ??
      m.readByAdmin ??
      false
    );
  }

  function renderReadStatus(m) {
    const mine = isUserMessage(m);

    if (!mine) return null;

    const read = isReadByAdmin(m);

    return (
      <span className="inline-flex items-center gap-1 text-[11px]">
        <FontAwesomeIcon
          icon={read ? faCheckDouble : faCheck}
          className={read ? 'text-green-600' : 'text-white/70'}
        />
        <span className={read ? 'text-green-600' : 'text-[#9CA3AF]'}>
          {read ? 'Lu' : 'Envoyé'}
        </span>
      </span>
    );
  }

  return (
    <div
      className="min-h-screen bg-[#F8F8FA] p-4 md:p-6"
      style={{
        backgroundImage: "url('/public/background1.png')", // Chemin de l'image d'arrière-plan
        backgroundSize: 'cover', // L'image couvre tout l'écran
        backgroundPosition: 'center', // Centrer l'image
        backgroundRepeat: 'no-repeat', // Empêcher la répétition de l'image
        backgroundAttachment: 'fixed', // Rendre l'arrière-plan fixe
      }}
    >
      <div
        data-aos="zoom-in"
        data-aos-duration="1200"
        data-aos-delay="300"
        data-aos-once="true" className="mx-auto flex max-w-5xl flex-col">
        <div className="mb-6 rounded-3xl border border-[#ECECF1] bg-white px-6 py-6 shadow-sm">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-[#1F1F28]">
                Messagerie
              </h1>
              <p className="mt-2 text-sm md:text-base text-[#6B7280]">
                Échangez directement avec l’équipe UCAN.
              </p>
            </div>

            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50">
              <FontAwesomeIcon icon={faEnvelope} className="text-xl text-[#E71C24]" />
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

        <div
          className="overflow-hidden rounded-3xl border border-[#ECECF1] bg-white shadow-sm"
          style={{ height: 'calc(100vh - 240px)' }}
        >
          <div className="flex items-center gap-3 border-b border-[#ECECF1] px-5 py-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-sm font-bold text-white">
              <img src="/public/logo.png" alt="" />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h2 className="truncate text-sm font-semibold text-[#1F1F28]">
                  Support UCAN
                </h2>
                <FontAwesomeIcon
                  icon={faCircle}
                  className="text-[8px] text-green-500"
                />
              </div>

              <p className="mt-1 text-xs text-[#6B7280]">
                Assistance et accompagnement
              </p>
            </div>
          </div>

          <div className="flex h-[calc(100%-73px)] flex-col">
            <div className="flex-1 overflow-y-auto px-4 py-5 md:px-6"
              style={{ backgroundImage: "url('/public/chat-bg.png')", backgroundRepeat: 'no-repeat', backgroundPosition: 'center', backgroundSize: 'contain' }}
            >
              {loading ? (
                <div className="flex justify-center py-10">
                  <Spinner color="black" size="md" />
                </div>
              ) : messages.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="mb-3 text-4xl">💬</div>
                  <div className="mb-1 text-sm font-medium text-[#374151]">
                    Démarrez la conversation
                  </div>
                  <div className="text-xs text-[#9CA3AF]">
                    Notre équipe vous répondra dans les plus brefs délais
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
                            <FontAwesomeIcon icon={faUser} className="text-xs" />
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
                            className={`mt-1 flex flex-wrap items-center gap-2 px-1 text-[11px] ${mine ? 'justify-end' : 'justify-start'
                              }`}
                          >
                            <span className="text-[#9CA3AF]">
                              {fmtDateTime(m.created_at || m.sent_at)}
                            </span>

                            {mine ? (
                              renderReadStatus(m)
                            ) : (
                              <span className="text-[#9CA3AF]">
                                {isReadByUser(m) ? 'Lu' : 'Reçu'}
                              </span>
                            )}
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
                  <div ref={bottomRef} />
                </div>
              )}
            </div>

            <form
              onSubmit={send}
              className="border-t border-[#ECECF1] bg-white px-4 py-4 md:px-5"
            >
              <div className="flex items-start gap-3">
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
                    className="min-h-[48px] w-full resize-none rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB] px-4 py-3 text-sm text-[#1F1F28] outline-none transition focus:border-[#E71C24] focus:bg-white"
                    disabled={sending}
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#E71C24] px-5 text-sm font-semibold text-white transition hover:bg-[#BF1F25] disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={sending || !text.trim()}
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
        </div>
      </div>
    </div>
  );
}