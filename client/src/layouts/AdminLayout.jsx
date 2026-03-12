import { useState, useEffect, useMemo, useCallback } from 'react';
import { NavLink, useNavigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { adminApi } from '../services/api';
import UcanLogo from '../components/UcanLogo';
import Avatar from '../components/Avatar';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faGrip,
  faUsers,
  faNewspaper,
  faEnvelope,
  faGear,
  faBars,
  faBell,
  faMagnifyingGlass,
  faArrowRightFromBracket,
} from '@fortawesome/free-solid-svg-icons';

export default function AdminLayout() {
  const { admin, logoutAdmin } = useAuth();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [unreadMessages, setUnreadMessages] = useState(0);

  async function handleLogout() {
    await logoutAdmin();
    navigate('/admin/login');
  }

  const loadUnreadMessages = useCallback(async () => {
    try {
      const r = await adminApi.getConversations(
        new URLSearchParams({ page: 1, limit: 100 })
      );

      if (!r.ok) return;

      const conversations = r.data?.conversations || [];

      const totalUnread = conversations.reduce((sum, conv) => {
        const unread =
          conv.unread_count ??
          conv.unreadCount ??
          conv.unread_messages ??
          conv.unreadMessages ??
          conv.admin_unread_count ??
          conv.adminUnreadCount ??
          0;

        return sum + Number(unread || 0);
      }, 0);

      setUnreadMessages(totalUnread);
    } catch (error) {
      console.error('Erreur chargement messages non lus :', error);
    }
  }, []);

  useEffect(() => {
    loadUnreadMessages();

    const interval = setInterval(() => {
      loadUnreadMessages();
    }, 15000);

    return () => clearInterval(interval);
  }, [loadUnreadMessages]);

  const NAV = useMemo(
    () => [
      { to: '/admin/dashboard', icon: faGrip, label: 'Dashboard' },
      { to: '/admin/users', icon: faUsers, label: 'Utilisateurs' },
      { to: '/admin/publications', icon: faNewspaper, label: 'Publications' },
      {
        to: '/admin/messages',
        icon: faEnvelope,
        label: 'Messages',
        badge: unreadMessages,
      },
      { to: '/admin/settings', icon: faGear, label: 'Paramètres' },
    ],
    [unreadMessages]
  );

  return (
    <div className="flex h-screen overflow-hidden bg-[#F8F8FA]">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed left-0 top-0 z-30 flex h-full w-64 flex-col border-r border-white/10
          bg-[#1F1113] transform transition-transform duration-200
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          lg:static
        `}
      >
        <div className="border-b border-white/10 px-5 py-4">
          <UcanLogo />
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {NAV.map(({ to, icon, label, badge }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `
                group flex w-full items-center justify-between rounded-xl px-3 py-3 text-sm font-medium transition-all duration-200
                ${
                  isActive
                    ? 'bg-[#E71C24]/12 text-[#E71C24]'
                    : 'text-gray-300 hover:bg-white/5 hover:text-white'
                }
              `
              }
            >
              {({ isActive }) => (
                <>
                  <div className="flex min-w-0 items-center gap-3">
                    <FontAwesomeIcon
                      icon={icon}
                      className={`w-4 flex-shrink-0 ${
                        isActive ? 'text-[#E71C24]' : 'text-gray-400 group-hover:text-white'
                      }`}
                    />
                    <span className="truncate">{label}</span>
                  </div>

                  {label === 'Messages' && badge > 0 && (
                    <span className="ml-3 inline-flex min-w-[22px] items-center justify-center rounded-full bg-[#E71C24] px-2 py-0.5 text-[11px] font-bold text-white">
                      {badge > 99 ? '99+' : badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-white/10 p-3">
          <div className="flex items-center gap-3 rounded-2xl bg-white/5 p-3">
            <Avatar name={admin?.admin_name} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-white">
                {admin?.admin_name || 'Admin'}
              </p>
              <button
                onClick={handleLogout}
                className="mt-1 flex items-center gap-1 text-[11px] text-gray-400 transition-colors hover:text-[#E71C24]"
              >
                <FontAwesomeIcon icon={faArrowRightFromBracket} className="text-[10px]" />
                Se déconnecter
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Right side */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex h-16 flex-shrink-0 items-center gap-3 border-b border-[#ECECF1] bg-white px-4 shadow-sm">
          <button
            className="rounded-xl p-2 text-gray-600 transition hover:bg-gray-100 lg:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <FontAwesomeIcon icon={faBars} />
          </button>

          <div className="relative flex-1 max-w-md">
            <FontAwesomeIcon
              icon={faMagnifyingGlass}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-gray-400"
            />
            <input
              className="w-full rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] py-2.5 pl-10 pr-4 text-sm text-[#1F1F28] outline-none transition focus:border-[#E71C24] focus:bg-white"
              placeholder="Rechercher..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="ml-auto flex items-center gap-2">
            <button
              className="relative rounded-xl p-2 text-gray-500 transition hover:bg-red-50 hover:text-[#E71C24]"
              title="Notifications"
            >
              <FontAwesomeIcon icon={faBell} />
              {unreadMessages > 0 && (
                <span className="absolute -right-1 -top-1 inline-flex min-w-[18px] items-center justify-center rounded-full bg-[#E71C24] px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {unreadMessages > 99 ? '99+' : unreadMessages}
                </span>
              )}
            </button>

            <div className="flex items-center gap-2 border-l border-[#ECECF1] pl-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-sm font-bold text-white">
              <img src="/public/logo.png" alt="" />
            </div>
              <div className="hidden sm:flex flex-col">
                <span className="text-xs font-semibold leading-tight text-[#1F1F28]">
                  {admin?.admin_name || 'Admin'}
                </span>
              </div>
              <span className="rounded-full border border-green-200 bg-green-50 px-2 py-0.5 text-[10px] font-bold text-green-700">
                EN LIGNE
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-5">
          <Outlet context={{ unreadMessages, refreshUnreadMessages: loadUnreadMessages }} />
        </main>
      </div>
    </div>
  );
}