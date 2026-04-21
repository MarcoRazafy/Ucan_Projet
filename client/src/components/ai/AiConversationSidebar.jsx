import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faPlus,
  faMessage,
} from '@fortawesome/free-solid-svg-icons';
import Spinner from '../Spinner';

export default function AiConversationSidebar({
  conversations = [],
  activeConversationId = null,
  loading = false,
  creatingConversation = false,
  sending = false,
  onSelectConversation,
  onNewConversation,
}) {
  function fmtConversationDate(value) {
    if (!value) return '';

    const d = new Date(value);

    return d.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: '2-digit',
    });
  }

  function buildConversationTitle(conversation) {
    const raw = String(conversation?.preview || '').trim();

    if (!raw) return 'Nouvelle conversation';
    if (raw.length <= 38) return raw;

    return `${raw.slice(0, 38)}...`;
  }

  return (
    <aside className="border-b border-[#ECECF1] bg-[#FCFCFD] lg:border-b-0 lg:border-r">
      <div className="flex items-center justify-between gap-3 border-b border-[#ECECF1] px-4 py-4">
        <div>
          <h2 className="text-sm font-semibold text-[#1F1F28]">
            Historique IA
          </h2>
          <p className="mt-1 text-xs text-[#6B7280]">
            {conversations.length} conversation{conversations.length > 1 ? 's' : ''}
          </p>
        </div>

        <button
          type="button"
          onClick={onNewConversation}
          disabled={creatingConversation || sending}
          className="inline-flex h-10 items-center gap-2 rounded-2xl bg-[#E71C24] px-4 text-sm font-medium text-white transition hover:bg-[#bf1f25] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {creatingConversation ? <Spinner size="sm" /> : <FontAwesomeIcon icon={faPlus} />}
          New message
        </button>
      </div>

      <div className="h-[calc(100%-73px)] overflow-y-auto p-3">
        {loading ? (
          <div className="flex justify-center py-10">
            <Spinner color="black" size="md" />
          </div>
        ) : conversations.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center px-4 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-[#E71C24]">
              <FontAwesomeIcon icon={faMessage} />
            </div>

            <p className="text-sm font-medium text-[#374151]">
              Aucune conversation
            </p>

            <p className="mt-1 text-xs text-[#9CA3AF]">
              Cliquez sur New message pour commencer
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {conversations.map((conversation) => {
              const isActive = conversation.id === activeConversationId;

              return (
                <button
                  key={conversation.id}
                  type="button"
                  onClick={() => onSelectConversation?.(conversation.id)}
                  className={`w-full rounded-2xl border px-4 py-3 text-left transition ${
                    isActive
                      ? 'border-[#E71C24] bg-red-50'
                      : 'border-[#ECECF1] bg-white hover:border-[#E71C24]/40 hover:bg-[#FFF8F8]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#1F1F28]">
                        {buildConversationTitle(conversation)}
                      </p>

                      <p className="mt-1 line-clamp-2 text-xs text-[#6B7280]">
                        {conversation.preview || 'Nouvelle conversation'}
                      </p>
                    </div>

                    <span className="shrink-0 text-[11px] text-[#9CA3AF]">
                      {fmtConversationDate(
                        conversation.last_message_at ||
                          conversation.updated_at ||
                          conversation.created_at
                      )}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
}