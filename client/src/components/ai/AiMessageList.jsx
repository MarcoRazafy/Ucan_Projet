import { useEffect, useRef } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faRobot,
  faUser,
} from '@fortawesome/free-solid-svg-icons';
import Spinner from '../Spinner';

export default function AiMessageList({
  messages = [],
  loading = false,
  sending = false,
  emptyTitle = 'Commencez votre échange avec l’assistant IA',
  emptySubtitle = 'Posez votre première question',
}) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, sending]);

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

  function isUserMessage(message) {
    return message.role === 'user';
  }

  if (loading) {
    return (
      <div className="flex justify-center py-10">
        <Spinner color="black" size="md" />
      </div>
    );
  }

  if (!messages.length) {
    return (
      <div className="flex h-full flex-col items-center justify-center text-center">
        <div className="mb-3 text-4xl">🤖</div>
        <div className="mb-1 text-sm font-medium text-[#374151]">
          {emptyTitle}
        </div>
        <div className="text-xs text-[#9CA3AF]">
          {emptySubtitle}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {messages.map((message) => {
        const mine = isUserMessage(message);

        return (
          <div
            key={message.id}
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
                <p className="whitespace-pre-wrap break-words">
                  {message.content}
                </p>
              </div>

              <div
                className={`mt-1 flex items-center gap-2 px-1 text-[11px] ${
                  mine ? 'justify-end' : 'justify-start'
                }`}
              >
                <span className="text-[#9CA3AF]">
                  {fmtDateTime(message.created_at)}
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
  );
}