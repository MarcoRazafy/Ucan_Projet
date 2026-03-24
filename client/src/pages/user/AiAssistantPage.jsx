import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import Alert from '../../components/Alert';
import Spinner from '../../components/Spinner';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faPaperPlane,
  faRobot,
  faUser,
  faCircle,
  faSparkles,
  faComments,
} from '@fortawesome/free-solid-svg-icons';

export default function AiAssistantPage() {
  const { user } = useAuth();

  const [messages, setMessages] = useState([
    {
      id: 1,
      role: 'assistant',
      content:
        `Bonjour ${user?.name ? user.name : ''} 👋\nJe suis l’Assistant IA UCAN. Je peux vous aider sur l’immigration, les études, les emplois et les services UCAN.`,
      created_at: new Date().toISOString(),
    },
  ]);

  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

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

  function addMessage(message) {
    setMessages((prev) => [...prev, message]);
  }

  async function send(e) {
    e.preventDefault();
    if (!text.trim() || sending) return;

    const userMessage = {
      id: Date.now(),
      role: 'user',
      content: text.trim(),
      created_at: new Date().toISOString(),
    };

    addMessage(userMessage);
    setText('');
    setSending(true);
    setLoading(true);
    setError('');

    try {
      // Remplace cette partie par ton vrai appel API
      // Exemple futur :
      // const r = await userApi.sendAiMessage({ message: userMessage.content });

      await new Promise((resolve) => setTimeout(resolve, 1200));

      const fakeReply = {
        id: Date.now() + 1,
        role: 'assistant',
        content:
          "Merci pour votre message. Cette interface est prête pour être reliée à n8n. La prochaine étape sera de connecter ce champ au webhook ou à votre backend Node.js.",
        created_at: new Date().toISOString(),
      };

      addMessage(fakeReply);

      // Exemple réel plus tard :
      // if (r.ok) {
      //   addMessage({
      //     id: Date.now() + 1,
      //     role: 'assistant',
      //     content: r.data.reply,
      //     created_at: new Date().toISOString(),
      //   });
      // } else {
      //   setError(r.data?.error || "Erreur lors de l'envoi");
      // }
    } catch (err) {
      setError("L'assistant IA est momentanément indisponible.");
    } finally {
      setSending(false);
      setLoading(false);
    }
  }

  function isUserMessage(message) {
    return message.role === 'user';
  }

  function quickPrompt(prompt) {
    setText(prompt);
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
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-[#1F1F28]">
                Assistant IA UCAN
              </h1>
              <p className="mt-2 text-sm md:text-base text-[#6B7280]">
                Posez vos questions sur le Canada, les études, l’immigration,
                les emplois et les services UCAN.
              </p>
            </div>

            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50">
              <FontAwesomeIcon
                icon={faSparkles}
                className="text-xl text-[#E71C24]"
              />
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
                En ligne • Réponses automatiques
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-[#E71C24]">
              <FontAwesomeIcon icon={faComments} />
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
              {messages.length === 0 ? (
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

                  {loading && (
                    <div className="flex items-end gap-2 justify-start">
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
                    placeholder="Écrivez votre question..."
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