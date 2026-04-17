import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { userApi } from '../../services/api';
import { timeAgo } from '../../utils/helpers';
import Alert from '../../components/Alert';
import EmptyState from '../../components/EmptyState';
import Spinner from '../../components/Spinner';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBell,
  faNewspaper,
  faComments,
  faCircleInfo,
  faChevronRight,
  faCheckDouble,
  faClock,
} from '@fortawesome/free-solid-svg-icons';

function notifTypeMeta(type) {
  switch (type) {
    case 'NEW_PUBLICATION':
      return {
        label: 'Nouvelle publication',
        icon: faNewspaper,
        iconBg: 'bg-red-50',
        iconColor: 'text-[#E71C24]',
        chip: 'Publication',
        chipClass: 'bg-red-50 text-[#E71C24] border-red-200',
      };
    case 'NEW_MESSAGE':
      return {
        label: 'Nouveau message',
        icon: faComments,
        iconBg: 'bg-blue-50',
        iconColor: 'text-blue-600',
        chip: 'Message',
        chipClass: 'bg-blue-50 text-blue-700 border-blue-200',
      };
    default:
      return {
        label: 'Notification',
        icon: faCircleInfo,
        iconBg: 'bg-gray-100',
        iconColor: 'text-gray-600',
        chip: 'Info',
        chipClass: 'bg-gray-100 text-gray-700 border-gray-200',
      };
  }
}

function getNotifText(n) {
  return n.title || n.message || n.body || 'Nouvelle notification';
}

function getNotifSubtext(n) {
  if (n.type === 'NEW_PUBLICATION') {
    return 'Cliquez pour ouvrir la publication';
  }
  if (n.type === 'NEW_MESSAGE') {
    return 'Cliquez pour ouvrir la conversation';
  }
  return 'Cliquez pour voir le détail';
}

function getNotifPath(n) {
  if (n.type === 'NEW_PUBLICATION' && n.publication_id) {
    return `/user/publications/${n.publication_id}`;
  }

  if (n.type === 'NEW_MESSAGE') {
    if (n.conversation_id) return `/user/messages?conversation=${n.conversation_id}`;
    if (n.message_id) return `/user/messages?message=${n.message_id}`;
    return '/user/messages';
  }

  if (n.link) return n.link;

  return '/user/notifications';
}

function NotificationItem({ notification, onClick }) {
  const meta = notifTypeMeta(notification.type);
  const unread = !notification.is_read;

  return (
    <button
      type="button"
      onClick={() => onClick(notification)}
      className={`w-full text-left transition ${
        unread ? 'bg-[#FFF7F7]' : 'bg-white hover:bg-[#FAFAFB]'
      }`}
    >
      <div className="flex items-start gap-4 px-5 py-5">
        <div className="relative shrink-0">
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-2xl ${meta.iconBg}`}
          >
            <FontAwesomeIcon icon={meta.icon} className={`text-lg ${meta.iconColor}`} />
          </div>

          {unread && (
            <span className="absolute -right-1 -top-1 h-3.5 w-3.5 rounded-full border-2 border-white bg-[#E71C24]" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${meta.chipClass}`}
            >
              {meta.chip}
            </span>

            {unread && (
              <span className="inline-flex rounded-full bg-[#E71C24] px-2.5 py-1 text-xs font-semibold text-white">
                Nouveau
              </span>
            )}
          </div>

          <p
            className={`text-sm leading-6 md:text-[15px] ${
              unread ? 'font-semibold text-[#1F1F28]' : 'font-medium text-[#374151]'
            }`}
          >
            {getNotifText(notification)}
          </p>

          {(notification.body || notification.message) && (
            <p className="mt-1 text-sm text-[#6B7280]">
              {getNotifSubtext(notification)}
            </p>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-[#9CA3AF]">
            <span className="inline-flex items-center gap-2">
              <FontAwesomeIcon icon={faClock} />
              {timeAgo(notification.created_at)}
            </span>

            <span className="text-[#D1D5DB]">•</span>

            <span>{meta.label}</span>
          </div>
        </div>

        <div className="shrink-0 pt-1 text-[#9CA3AF]">
          <FontAwesomeIcon icon={faChevronRight} className="text-sm" />
        </div>
      </div>
    </button>
  );
}

export default function NotificationsPage() {
  const navigate = useNavigate();

  const [notifs, setNotifs] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');
  const limit = 15;

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit });

    const r = await userApi.getNotifications(params);

    if (r.ok) {
      setNotifs(r.data.notifications || []);
      setTotal(r.data.total || 0);
      setError('');
    } else {
      setError(r.data?.error || 'Impossible de charger les notifications');
    }

    setLoading(false);
  }, [page]);

  useEffect(() => {
    load();

    const interval = setInterval(() => {
      load();
    }, 10000);

    const handleFocus = () => {
      load();
    };

    window.addEventListener('focus', handleFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', handleFocus);
    };
  }, [load]);

  async function markRead(id) {
    const r = await userApi.readNotification(id);
    if (r?.ok === false) return false;

    setNotifs((prev) =>
      prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
    );
    return true;
  }

  async function markAll() {
    const r = await userApi.readAllNotifications();
    if (r?.ok === false) {
      setError(r.data?.error || 'Impossible de tout marquer comme lu');
      return;
    }

    setNotifs((prev) => prev.map((n) => ({ ...n, is_read: true })));
  }

  async function handleNotifClick(notification) {
    if (busyId) return;

    setBusyId(notification.id);

    try {
      if (!notification.is_read) {
        await markRead(notification.id);
      }

      const path = getNotifPath(notification);
      navigate(path);
    } finally {
      setBusyId(null);
    }
  }

  const unreadCount = notifs.filter((n) => !n.is_read).length;

  return (
    <div
      className="min-h-screen px-6 py-8 md:px-8 lg:px-10"
      style={{
        backgroundImage: "url('/public/background1.png')", // Chemin de l'image d'arrière-plan
        backgroundSize: 'cover', // L'image couvre tout l'écran
        backgroundPosition: 'center', // Centrer l'image
        backgroundRepeat: 'no-repeat', // Empêcher la répétition de l'image
        backgroundAttachment: 'fixed', // Rendre l'arrière-plan fixe
      }}
    >
      <div
      data-aos="fade-up"
      data-aos-duration="1200"
      data-aos-delay="300"
      data-aos-once="true" className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-6 rounded-[24px] border border-[#ECECF1] bg-white px-6 py-6 shadow-[0_8px_24px_rgba(0,0,0,0.05)]">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FDEDEE] text-[#E71C24]">
                <FontAwesomeIcon icon={faBell} className="text-xl" />
              </div>

              <div>
                <h1 className="text-2xl font-bold text-[#1F1F28] md:text-3xl">
                  Notifications
                </h1>
                <p className="mt-1 text-sm text-[#6B7280] md:text-base">
                  Vos alertes, nouvelles publications et messages récents
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-[#FAFAFB] px-4 py-3 text-center">
                <div className="text-xl font-bold text-[#1F1F28]">{unreadCount}</div>
                <div className="text-xs text-[#6B7280]">non lue(s)</div>
              </div>

              {unreadCount > 0 && (
                <button
                  onClick={markAll}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#ECECF1] bg-white px-4 py-3 text-sm font-semibold text-[#374151] transition hover:border-[#E71C24] hover:text-[#E71C24]"
                >
                  <FontAwesomeIcon icon={faCheckDouble} />
                  Tout marquer lu
                </button>
              )}
            </div>
          </div>
        </div>

        {error && <Alert type="error">{error}</Alert>}

        {loading ? (
          <div className="flex justify-center py-14">
            <Spinner color="red" size="md" />
          </div>
        ) : notifs.length === 0 ? (
          <div className="rounded-[24px] border border-[#ECECF1] bg-white p-6 shadow-[0_8px_24px_rgba(0,0,0,0.05)]">
            <EmptyState
              icon="🔔"
              title="Aucune notification"
              sub="Vous serez notifié des nouvelles publications, messages et mises à jour"
            />
          </div>
        ) : (
          <div className="overflow-hidden rounded-[24px] border border-[#ECECF1] bg-white shadow-[0_8px_24px_rgba(0,0,0,0.05)]">
            <div className="divide-y divide-[#F1F1F4]">
              {notifs.map((n) => (
                <NotificationItem
                  key={n.id}
                  notification={n}
                  onClick={handleNotifClick}
                />
              ))}
            </div>
          </div>
        )}

        {total > limit && (
          <div className="mt-6 flex flex-col gap-3 border-t border-[#ECECF1] pt-5 sm:flex-row sm:items-center sm:justify-between">
            <button
              className="rounded-xl border border-[#E5E7EB] bg-white px-4 py-2 text-sm font-medium text-[#374151] transition hover:bg-[#F9FAFB] disabled:cursor-not-allowed disabled:opacity-50"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              ← Précédent
            </button>

            <span className="text-sm text-[#6B7280]">
              Page {page} · {total} notification(s)
            </span>

            <button
              className="rounded-xl border border-[#E5E7EB] bg-white px-4 py-2 text-sm font-medium text-[#374151] transition hover:bg-[#F9FAFB] disabled:cursor-not-allowed disabled:opacity-50"
              disabled={page * limit >= total}
              onClick={() => setPage((p) => p + 1)}
            >
              Suivant →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}