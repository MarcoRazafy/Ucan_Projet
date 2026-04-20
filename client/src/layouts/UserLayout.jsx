import { useState, useEffect, useCallback } from 'react';
import { NavLink, useNavigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { userApi } from '../services/api';
import UcanLogo from '../components/UcanLogo';
import Avatar from '../components/Avatar';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faGrip, faBook, faComments, faBell, faUser,
  faBars, faArrowRightFromBracket, faEnvelope,faSearchDollar,
} from '@fortawesome/free-solid-svg-icons';

export default function UserLayout() {
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  async function handleLogout() {
    await logoutUser();
    navigate('/login');
  }

  const loadIndicators = useCallback(async () => {
    try {
      const [msgRes, notifRes] = await Promise.all([
        userApi.getMessagesUnreadCount(),
        userApi.getNotificationsUnreadCount(),
      ]);
      
      if (msgRes.ok) {
        setUnreadMessages(
          Number(
            msgRes.data?.unread_count ??
            msgRes.data?.count ??
            0
          )
        );
      }

      if (notifRes.ok) {
        setUnreadNotifications(
          Number(
            notifRes.data?.unread_count ??
            notifRes.data?.count ??
            0
          )
        );
      }
    } catch (error) {
      console.error('Erreur chargement indicateurs user :', error);
    }
  }, []);

  useEffect(() => {
    loadIndicators();

    const interval = setInterval(() => {
      loadIndicators();
    }, 15000);

    return () => clearInterval(interval);
  }, [loadIndicators]);

  const NAV = [
    { to: '/dashboard', icon: faGrip, label: 'Dashboard' },
    { to: '/publications', icon: faBook, label: 'Guides d’Immigration' },
    { to: '/Opportunités', icon: faSearchDollar, label: 'Opportunités' },
    // { to: '/messages', icon: faComments, label: 'Messagerie', badge: unreadMessages },
    { to: '/messages/admin', icon: faEnvelope, label: 'Messages Admin', badge: unreadMessages },
    { to: '/notifications', icon: faBell, label: 'Notifications', badge: unreadNotifications },
    { to: '/account', icon: faUser, label: 'Mon Compte' },
  ];

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/40 z-20 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <aside className={`
        fixed lg:static top-0 left-0 z-30 h-full w-60 bg-white border-r border-gray-200 flex flex-col
        transform transition-transform duration-200
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="p-4 border-b border-gray-100">
          <UcanLogo />
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-2">
          {NAV.map(({ to, icon, label, badge }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between gap-3 rounded-2xl px-4 py-4 text-[15px] font-semibold transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-[#BF1F25] via-[#E71C24] to-[#FF2D35] text-white shadow-[0_10px_24px_rgba(231,28,36,0.22)]'
                    : 'text-[#2F2F39] hover:bg-[#E71C24]/5 hover:text-[#E71C24]'
                }`
              }
            >
              <div className="flex items-center gap-3 min-w-0">
                <FontAwesomeIcon icon={icon} className="w-5 flex-shrink-0" />
                <span>{label}</span>
              </div>

              {badge > 0 && (
                <span className="inline-flex min-w-[20px] items-center justify-center rounded-full bg-[#E71C24] px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {badge > 99 ? '99+' : badge}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-gray-100" 
      
        >
          <div className="bg-[#e71c24]/8 border border-[#e71c24]/20 rounded-lg p-3 text-center mb-3"
            style={
              
              {backgroundImage: 'url(/public/fond-chat-boat.png)', backgroundSize: 'cover', backgroundPosition: 'center'}
            }
          >
            <p className="text-xs font-semibold text-[#e71c24] mb-0.5">Besoin d'aide ?</p>
            <p className="text-[11px] text-gray-600 mb-2">Chat avec IA assistant</p>
            <NavLink to="/messages/ai" className="btn-primary text-xs px-3 py-1.5 justify-center w-full relative">
              <FontAwesomeIcon icon={faComments} className="text-xs" />
              ChatBoat
              {unreadMessages > 0 && (
                <span className="absolute -top-1 -right-1 inline-flex min-w-[18px] items-center justify-center rounded-full bg-[#E71C24] px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {unreadMessages > 99 ? '99+' : unreadMessages}
                </span>
              )}
            </NavLink>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-14 bg-white border-b border-gray-200 flex items-center px-4 gap-3 flex-shrink-0 shadow-sm">
          <button
            className="lg:hidden p-1.5 rounded-lg hover:bg-gray-100 text-gray-600 transition-colors duration-200"
            onClick={() => setSidebarOpen(true)}
          >
            <FontAwesomeIcon icon={faBars} />
          </button>

          <nav className="hidden md:flex items-center gap-1 flex-1">
            {[
              { label: 'Guides', to: '/publications' },
              { label: 'Jobs', to: '/Opportunités' },
              { label: 'Webinaires', to: '/webinaire' },  
              { label: 'À propos', to: '/about' },
            ].map(({ label, to }) => (
              <NavLink
                key={label}
                to={to}
                className={({ isActive }) =>
                  `px-3 py-1.5 text-sm font-medium rounded-lg transition-all duration-200 ${
                    isActive
                      ? 'text-[#e71c24] bg-[#e71c24]/5'
                      : 'text-gray-600 hover:text-[#e71c24] hover:bg-[#e71c24]/5'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <NavLink
              to="/notifications"
              className="relative p-2 rounded-lg hover:bg-[#e71c24]/5 text-gray-500 hover:text-[#e71c24] transition-all duration-200"
            >
              <FontAwesomeIcon icon={faBell} />
              {unreadNotifications > 0 && (
                <span className="absolute -right-1 -top-1 inline-flex min-w-[18px] items-center justify-center rounded-full bg-[#E71C24] px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {unreadNotifications > 99 ? '99+' : unreadNotifications}
                </span>
              )}
            </NavLink>

            <NavLink
              to="/messages/admin"
              className="relative p-2 rounded-lg hover:bg-[#e71c24]/5 text-gray-500 hover:text-[#e71c24] transition-all duration-200"
            >
              <FontAwesomeIcon icon={faEnvelope} />
              {unreadMessages > 0 && (
                <span className="absolute -right-1 -top-1 inline-flex min-w-[18px] items-center justify-center rounded-full bg-[#E71C24] px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {unreadMessages > 99 ? '99+' : unreadMessages}
                </span>
              )}
            </NavLink>

            <div className="flex items-center gap-2 pl-2 border-l border-gray-200">
              <Avatar name={user?.name} size="sm" />
              <div className="hidden sm:flex flex-col">
                <span className="text-xs font-semibold text-gray-900 leading-tight">{user?.name || 'Utilisateur'}</span>
                <span className="text-[10px] text-gray-400">Membre</span>
              </div>
              <button
                onClick={handleLogout}
                className="ml-1 p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-[#e71c24] transition-all duration-200"
                title="Se déconnecter"
              >
                <FontAwesomeIcon icon={faArrowRightFromBracket} className="text-xs" />
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          <Outlet context={{ refreshIndicators: loadIndicators }} />
        </main>
      </div>
    </div>
  );
}