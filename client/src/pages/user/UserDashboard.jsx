import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { userApi } from '../../services/api';
import { fmtDate, catLabel, catBadgeClass, timeAgo } from '../../utils/helpers';
import Spinner from '../../components/Spinner';

function FeatureCard({ icon, title, desc, cta, to, bg }) {
  return (
    <div className="card p-5 relative overflow-hidden hover:shadow-md transition-all cursor-pointer group">
      <div className={`absolute bottom-0 right-0 w-24 h-20 ${bg} rounded-tl-full opacity-40`} />
      <div className="flex items-start justify-between mb-3">
        <div className="w-10 h-10 bg-[#FDECEA] rounded-xl flex items-center justify-center text-lg">
          {icon}
        </div>
        <div className="w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center text-gray-500 text-xs group-hover:bg-[#C0392B] group-hover:text-white transition-colors">
          ›
        </div>
      </div>
      <h3 className="font-bold text-gray-900 text-sm mb-1">{title}</h3>
      <p className="text-xs text-gray-500 mb-4 leading-relaxed">{desc}</p>
      <Link to={to} className="btn-primary text-xs px-4 py-1.5">{cta} →</Link>
    </div>
  );
}

export default function UserDashboard() {
  const { user } = useAuth();
  const [pubs, setPubs] = useState([]);
  const [notifs, setNotifs] = useState([]);
  const [unread, setUnread] = useState(0);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [r1, r2, r3, r4] = await Promise.all([
        userApi.getPublications(new URLSearchParams({ page: 1, limit: 3 })),
        userApi.getNotifications(new URLSearchParams({ page: 1, limit: 4 })),
        userApi.getUnreadCount(),
        userApi.getSettings(),
      ]);
      if (r1.ok) setPubs(r1.data.publications || []);
      if (r2.ok) setNotifs(r2.data.notifications || []);
      if (r3.ok) setUnread(r3.data.unread_count || 0);
      if (r4.ok) setSettings(r4.data);
      setLoading(false);
    }
    load();
  }, []);

  const name = user?.name?.split(' ')[0] || 'Utilisateur';
  const isActive = user?.status === 'ACTIVE';
  const isPending = user?.status === 'PENDING';

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="page-header">
        <h1 className="page-title">Bienvenue, {name} ! 👋</h1>
        <p className="page-sub">
          Votre objectif : <span className="font-semibold text-[#C0392B]">Immigration au Canada 🍁</span>
        </p>
      </div>

      {isPending && (
        <div className="alert-warn">
          ⏳ Votre compte est en attente de validation par un administrateur.
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <FeatureCard
          icon="📋"
          title="Guides Immigration"
          desc="Accédez à tous les guides complets"
          cta="Consulter"
          to="/publications"
          bg="bg-[#FDECEA]"
        />
        <FeatureCard
          icon="💼"
          title="Opportunités d'Emploi"
          desc="+150 offres disponibles"
          cta="Voir les Jobs"
          to="/publications"
          bg="bg-blue-50"
        />
        <FeatureCard
          icon="📹"
          title="Webinaires à venir"
          desc="Prochains événements en ligne"
          cta="S'inscrire"
          to={settings?.webinar_link ? '#' : '/messages'}
          bg="bg-green-50"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-bold text-gray-900">Derniers Contenus</h2>
            </div>
            {loading ? (
              <div className="flex justify-center py-8"><Spinner color="red" /></div>
            ) : pubs.length === 0 ? (
              <div className="card p-8 text-center">
                <p className="text-4xl mb-2">📭</p>
                <p className="text-sm text-gray-500">
                  {isActive ? 'Aucune publication disponible' : 'Activez votre compte pour accéder aux contenus'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {pubs.map((p, i) => (
                  <div key={p.id} className="card group cursor-pointer hover:shadow-md transition-all">
                    <div className={`h-28 relative flex items-end p-3 ${i === 2 ? 'bg-gradient-to-br from-gray-900 to-[#C0392B]' : i === 1 ? 'bg-gradient-to-br from-slate-700 to-blue-900' : 'bg-gradient-to-br from-[#C0392B] to-[#96281B]'}`}>
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full text-white ${i === 2 ? 'bg-black/60' : 'bg-[#C0392B]/80'}`}>
                        {catLabel(p.category)}
                      </span>
                    </div>
                    <div className="p-3">
                      <h4 className="text-xs font-bold text-gray-900 mb-2 line-clamp-2">{p.title}</h4>
                      <Link to="/publications" className="text-[10px] font-semibold text-[#C0392B] hover:underline">
                        Lire →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4">
          {settings && (
            <div className="card overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-2">
                <span>📅</span>
                <span className="text-sm font-bold text-gray-900">Prochaine Consultation</span>
              </div>
              <div className="p-4">
                {settings.consultation_link ? (
                  <>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-bold text-gray-800">Lien disponible</span>
                      <span className="badge-active">Confirmée</span>
                    </div>
                    <p className="text-xs text-gray-500 mb-3">Accédez à votre consultation</p>
                    <a
                      href={settings.consultation_link}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-primary text-xs px-3 py-1.5 w-full justify-center"
                    >
                      Voir détails
                    </a>
                  </>
                ) : (
                  <p className="text-xs text-gray-500">Aucune consultation planifiée</p>
                )}
              </div>
            </div>
          )}

          <div className="card overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span>📈</span>
                <span className="text-sm font-bold text-gray-900">Mes Progrès</span>
              </div>
            </div>
            <div className="p-4">
              <p className="text-xs text-gray-600 mb-1">
                Profil complété à <span className="font-bold text-green-600">{user?.country ? '80%' : '60%'}</span>
              </p>
              <div className="h-2 bg-gray-200 rounded-full overflow-hidden mb-3">
                <div
                  className="h-full bg-[#C0392B] rounded-full transition-all"
                  style={{ width: user?.country ? '80%' : '60%' }}
                />
              </div>
              {[
                { label: 'Informations personnelles', done: !!user?.name },
                { label: 'Pays renseigné', done: !!user?.country },
                { label: 'Compte activé', done: isActive },
              ].map(item => (
                <div key={item.label} className="flex items-center gap-2 py-1">
                  <span className={`text-sm ${item.done ? 'text-green-500' : 'text-gray-300'}`}>
                    {item.done ? '✓' : '○'}
                  </span>
                  <span className={`text-xs ${item.done ? 'text-gray-700' : 'text-gray-400'}`}>{item.label}</span>
                </div>
              ))}
            </div>
          </div>

          {notifs.length > 0 && (
            <div className="card overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span>🔔</span>
                  <span className="text-sm font-bold text-gray-900">Notifications</span>
                </div>
                {unread > 0 && <span className="badge-active">{unread}</span>}
              </div>
              <div className="divide-y divide-gray-50">
                {notifs.slice(0, 3).map(n => (
                  <div key={n.id} className={`px-4 py-3 ${!n.is_read ? 'bg-red-50/40' : ''}`}>
                    <p className="text-xs font-semibold text-gray-800 mb-0.5">{n.title}</p>
                    <p className="text-[11px] text-gray-500">{timeAgo(n.created_at)}</p>
                  </div>
                ))}
              </div>
              <div className="px-4 py-2 border-t border-gray-100">
                <Link to="/notifications" className="text-xs font-semibold text-[#C0392B] hover:underline">
                  Voir toutes →
                </Link>
              </div>
            </div>
          )}

          <div className="card p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-[#FDECEA] rounded-lg flex items-center justify-center text-[#C0392B]">👤</div>
              <div className="flex-1">
                <p className="text-xs font-bold text-gray-900">{user?.name}</p>
                <p className="text-[11px] text-gray-500">{user?.email}</p>
              </div>
              <span className={`badge-${user?.status?.toLowerCase() || 'pending'}`}>
                {user?.status === 'ACTIVE' ? 'Actif' : user?.status === 'PENDING' ? 'En attente' : user?.status}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
