import { useState } from 'react';
import { NavLink, useNavigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import UcanLogo from '../components/UcanLogo';
import Avatar from '../components/Avatar';

const NAV = [
  { to: '/admin/dashboard', icon: '⊞', label: 'Dashboard' },
  { to: '/admin/users', icon: '👥', label: 'Utilisateurs' },
  { to: '/admin/publications', icon: '📰', label: 'Publications' },
  { to: '/admin/messages', icon: '✉️', label: 'Messages' },
  { to: '/admin/settings', icon: '⚙️', label: 'Paramètres' },
];

export default function AdminLayout() {
  const { admin, logoutAdmin } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState('');

  async function handleLogout() {
    await logoutAdmin();
    navigate('/admin/login');
  }

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-20 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <aside className={`
        fixed lg:static top-0 left-0 z-30 h-full w-60 bg-[#1C1C1C] flex flex-col
        transform transition-transform duration-200
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="p-4 border-b border-white/10">
          <UcanLogo />
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
          {NAV.map(({ to, icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `
                flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-all duration-150 w-full
                border-l-2 cursor-pointer
                ${isActive
                  ? 'bg-[#C0392B]/15 text-[#E74C3C] border-[#E74C3C]'
                  : 'text-gray-400 hover:bg-white/5 hover:text-white border-transparent'
                }
              `}
              onClick={() => setSidebarOpen(false)}
            >
              <span className="text-base w-5 text-center">{icon}</span>
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-white/10">
          <div className="flex items-center gap-3 p-2">
            <Avatar name={admin?.admin_name} size="sm" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-gray-300 truncate">{admin?.admin_name || 'Admin'}</p>
              <button
                onClick={handleLogout}
                className="text-[11px] text-gray-500 hover:text-[#E74C3C] transition-colors"
              >
                Se déconnecter
              </button>
            </div>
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

          <div className="relative flex-1 max-w-md">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
            <input
              className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm bg-gray-50 focus:outline-none focus:border-[#C0392B] focus:bg-white transition-all"
              placeholder="Rechercher..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <div className="ml-auto flex items-center gap-2">
            <button className="relative p-2 rounded-lg hover:bg-gray-100 text-gray-600 text-lg">
              🔔
              <span className="absolute top-1 right-1 w-2 h-2 bg-[#C0392B] rounded-full" />
            </button>
            <div className="flex items-center gap-2 pl-2 border-l border-gray-200">
              <Avatar name={admin?.admin_name} size="sm" />
              <div className="hidden sm:flex flex-col">
                <span className="text-xs font-semibold text-gray-900 leading-tight">{admin?.admin_name || 'Admin'}</span>
              </div>
              <span className="text-[10px] font-bold text-green-700 bg-green-50 border border-green-200 px-2 py-0.5 rounded-full">
                EN LIGNE
              </span>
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
