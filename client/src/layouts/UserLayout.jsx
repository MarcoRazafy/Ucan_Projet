import { useState } from 'react';
import { NavLink, useNavigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import UcanLogo from '../components/UcanLogo';
import Avatar from '../components/Avatar';

const NAV = [
  { to: '/dashboard', icon: '⊞', label: 'Dashboard' },
  { to: '/publications', icon: '📋', label: 'Guides & Publications' },
  { to: '/messages', icon: '💬', label: 'Messagerie' },
  { to: '/notifications', icon: '🔔', label: 'Notifications' },
  { to: '/account', icon: '👤', label: 'Mon Compte' },
];

export default function UserLayout() {
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unread, setUnread] = useState(0);

  async function handleLogout() {
    await logoutUser();
    navigate('/login');
  }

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

        <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
          {NAV.map(({ to, icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `sidebar-item ${isActive ? 'sidebar-item-active' : 'sidebar-item-inactive'}`
              }
              onClick={() => setSidebarOpen(false)}
            >
              <span className="text-base w-5 text-center">{icon}</span>
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-gray-100">
          <div className="bg-[#FDECEA] rounded-lg p-3 text-center mb-3">
            <p className="text-xs font-semibold text-[#C0392B] mb-0.5">Besoin d'aide ?</p>
            <p className="text-[11px] text-gray-600 mb-2">Chat avec un conseiller</p>
            <NavLink to="/messages" className="btn-primary text-xs px-3 py-1.5 justify-center w-full">
              Contacter
            </NavLink>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-14 bg-white border-b border-gray-200 flex items-center px-4 gap-3 flex-shrink-0">
          <button
            className="lg:hidden p-1.5 rounded-lg hover:bg-gray-100 text-gray-600"
            onClick={() => setSidebarOpen(true)}
          >
            ☰
          </button>

          <nav className="hidden md:flex items-center gap-1 flex-1">
            {['Guides', 'Jobs', 'Webinaires', 'À propos'].map(l => (
              <button key={l} className="px-3 py-1.5 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
                {l}
              </button>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <NavLink to="/notifications" className="relative p-2 rounded-lg hover:bg-gray-100 text-gray-600 text-lg">
              🔔
              {unread > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-[#C0392B] rounded-full" />
              )}
            </NavLink>
            <NavLink to="/messages" className="p-2 rounded-lg hover:bg-gray-100 text-gray-600 text-lg">✉️</NavLink>
            <div className="flex items-center gap-2 pl-2 border-l border-gray-200">
              <Avatar name={user?.name} size="sm" />
              <div className="hidden sm:flex flex-col">
                <span className="text-xs font-semibold text-gray-900 leading-tight">{user?.name || 'Utilisateur'}</span>
                <span className="text-[10px] text-gray-400">Membre</span>
              </div>
              <button onClick={handleLogout} className="ml-1 p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-700 text-xs">
                ⎋
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-5">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
