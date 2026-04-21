import { useEffect, useState } from "react";
import { userApi } from "../../services/api";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBell, faBookOpen } from "@fortawesome/free-solid-svg-icons";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadNotifications();
  }, []);

  async function loadNotifications() {
    try {
      const res = await userApi.getNotifications();

      if (res.ok) {
        const filtered = (res.data.notifications || []).filter(
          (n) => n.type === "NEW_PUBLICATION"
        );

        setNotifications(filtered);
      } else {
        setNotifications([]);
      }
    } catch (err) {
      console.error(err);
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  }

  async function markAllAsRead() {
    try {
      await userApi.readAllNotifications();
      setNotifications((prev) =>
        prev.map((n) => ({ ...n, is_read: true }))
      );
    } catch (err) {
      console.error(err);
    }
  }

  async function markAsRead(id) {
    try {
      await userApi.readNotification(id);
      setNotifications((prev) =>
        prev.map((n) =>
          n.id === id ? { ...n, is_read: true } : n
        )
      );
    } catch (err) {
      console.error(err);
    }
  }

  function formatDate(date) {
    return new Date(date).toLocaleString("fr-FR", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <FontAwesomeIcon icon={faBell} className="text-xl text-[#E71C24]" />
          <h1 className="text-2xl font-bold text-[#1F1F28]">
            Notifications
          </h1>

          {unreadCount > 0 && (
            <span className="rounded-full bg-red-500 px-2 py-1 text-xs text-white">
              {unreadCount}
            </span>
          )}
        </div>

        {notifications.length > 0 && (
          <button
            onClick={markAllAsRead}
            className="text-sm font-semibold text-[#E71C24] hover:underline"
          >
            Tout marquer comme lu
          </button>
        )}
      </div>

      <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">
        {loading ? (
          <div className="p-6 text-center text-gray-500">
            Chargement...
          </div>
        ) : notifications.length === 0 ? (
          <div className="p-10 text-center text-gray-500">
            Aucune nouvelle publication pour le moment
          </div>
        ) : (
          <div className="divide-y">
            {notifications.map((notif) => (
              <div
                key={notif.id}
                onClick={() => !notif.is_read && markAsRead(notif.id)}
                className={`flex cursor-pointer items-start gap-4 p-5 transition ${
                  !notif.is_read ? "bg-red-50" : "hover:bg-gray-50"
                }`}
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-50 text-[#E71C24]">
                  <FontAwesomeIcon icon={faBookOpen} />
                </div>

                <div className="flex-1">
                  <div className="font-semibold text-[#1F1F28]">
                    Nouvelle publication disponible
                  </div>

                  <div className="mt-1 text-sm text-gray-600">
                    {notif.title || "Un nouveau contenu est disponible sur UCAN"}
                  </div>

                  <div className="mt-2 text-xs text-gray-400">
                    {formatDate(notif.created_at)}
                  </div>
                </div>

                {!notif.is_read && (
                  <div className="mt-2 h-2 w-2 rounded-full bg-red-500"></div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}