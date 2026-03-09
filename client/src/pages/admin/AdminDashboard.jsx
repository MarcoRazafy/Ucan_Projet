import { useState, useEffect } from 'react';
import { adminApi } from '../../services/api';
import { fmtDate } from '../../utils/helpers';
import Spinner from '../../components/Spinner';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faUsers,
  faUserCheck,
  faUserClock,
  faUserSlash,
  faChartLine,
  faNewspaper,
  faCircleCheck,
  faClock,
  faBan,
  faArrowTrendUp,
} from '@fortawesome/free-solid-svg-icons';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [recentUsers, setRecentUsers] = useState([]);
  const [recentPubs, setRecentPubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    Promise.all([
      adminApi.getUserStats(),
      adminApi.getUsers(new URLSearchParams({ page: 1, limit: 5 })),
      adminApi.getPublications(new URLSearchParams({ page: 1, limit: 5 })),
    ]).then(([statsR, usersR, pubsR]) => {
      if (statsR.ok) setStats(statsR.data);
      if (usersR.ok) setRecentUsers(usersR.data.users || []);
      if (pubsR.ok) setRecentPubs(pubsR.data.publications || []);
      setLoading(false);
    });
  }, []);

  const totalUsers = Number(stats?.total_users || 0);
  const activeUsers = Number(stats?.users_active || 0);
  const pendingUsers = Number(stats?.users_pending || 0);
  const suspendedUsers = Number(stats?.users_suspended || 0);

  const activePercent = totalUsers ? Math.round((activeUsers / totalUsers) * 100) : 0;
  const pendingPercent = totalUsers ? Math.round((pendingUsers / totalUsers) * 100) : 0;
  const suspendedPercent = totalUsers ? Math.round((suspendedUsers / totalUsers) * 100) : 0;

  const statCards = [
    {
      label: 'Utilisateurs',
      value: totalUsers,
      icon: faUsers,
      iconBg: 'bg-red-100',
      iconColor: 'text-[#E71C24]',
      border: 'border-red-100',
    },
    {
      label: 'Actifs',
      value: activeUsers,
      icon: faUserCheck,
      iconBg: 'bg-green-100',
      iconColor: 'text-green-600',
      border: 'border-green-100',
    },
    {
      label: 'En attente',
      value: pendingUsers,
      icon: faUserClock,
      iconBg: 'bg-amber-100',
      iconColor: 'text-amber-600',
      border: 'border-amber-100',
    },
    {
      label: 'Suspendus',
      value: suspendedUsers,
      icon: faUserSlash,
      iconBg: 'bg-slate-200',
      iconColor: 'text-slate-600',
      border: 'border-slate-200',
    },
  ];

  const getStatusStyle = (status) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-green-100 text-green-700';
      case 'PENDING':
        return 'bg-amber-100 text-amber-700';
      case 'SUSPENDED':
        return 'bg-red-100 text-red-700';
      case 'DELETED':
        return 'bg-slate-200 text-slate-600';
      default:
        return 'bg-slate-100 text-slate-600';
    }
  };

  const getUserInitial = (name) => {
    return name?.charAt(0)?.toUpperCase() || '?';
  };

  const getPubStatusStyle = (isPublished) => {
    return isPublished
      ? 'bg-green-100 text-green-700'
      : 'bg-slate-200 text-slate-600';
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner color="black" size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F8FA] p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="rounded-3xl bg-white border border-[#ECECF1] shadow-sm px-6 py-6 md:px-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[#BF1F25] mb-2">Administration UCAN</p>
              <h1 className="text-3xl font-bold text-[#1F1F28]">Dashboard</h1>
              <p className="text-sm text-[#6B7280] mt-2">
                Vue d’ensemble de la plateforme, des utilisateurs et des publications.
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-2xl bg-[#FFF5F5] border border-[#F8D7DA] px-4 py-3">
              <div className="w-11 h-11 rounded-xl bg-[#E71C24] flex items-center justify-center text-white">
                <FontAwesomeIcon icon={faChartLine} />
              </div>
              <div>
                <p className="text-xs text-[#6B7280]">Performance globale</p>
                <p className="text-lg font-bold text-[#1F1F28]">{activePercent}% actifs</p>
              </div>
            </div>
          </div>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {statCards.map((item) => (
            <div
              key={item.label}
              className={`bg-white border ${item.border} rounded-3xl p-5 shadow-sm hover:shadow-md transition-all`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-[#6B7280]">{item.label}</p>
                  <h3 className="text-3xl font-bold text-[#1F1F28] mt-2">{item.value}</h3>
                </div>

                <div className={`w-12 h-12 rounded-2xl ${item.iconBg} flex items-center justify-center`}>
                  <FontAwesomeIcon icon={item.icon} className={`text-lg ${item.iconColor}`} />
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2 text-xs text-[#6B7280]">
                <FontAwesomeIcon icon={faArrowTrendUp} className="text-[#E71C24]" />
                <span>Suivi en temps réel</span>
              </div>
            </div>
          ))}
        </div>

        {/* Statistics section */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
          <div className="xl:col-span-2 bg-white border border-[#ECECF1] rounded-3xl shadow-sm p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-11 h-11 rounded-2xl bg-[#FFE5E7] flex items-center justify-center text-[#E71C24]">
                <FontAwesomeIcon icon={faChartLine} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-[#1F1F28]">Statistiques utilisateurs</h2>
                <p className="text-sm text-[#6B7280]">Répartition actuelle des comptes</p>
              </div>
            </div>

            <div className="space-y-5">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 text-sm font-medium text-[#1F1F28]">
                    <FontAwesomeIcon icon={faCircleCheck} className="text-green-600" />
                    <span>Utilisateurs actifs</span>
                  </div>
                  <span className="text-sm font-semibold text-green-600">{activePercent}%</span>
                </div>
                <div className="w-full h-3 bg-[#F1F2F4] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-green-500 rounded-full transition-all duration-500"
                    style={{ width: `${activePercent}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 text-sm font-medium text-[#1F1F28]">
                    <FontAwesomeIcon icon={faClock} className="text-amber-600" />
                    <span>En attente d’activation</span>
                  </div>
                  <span className="text-sm font-semibold text-amber-600">{pendingPercent}%</span>
                </div>
                <div className="w-full h-3 bg-[#F1F2F4] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-500 rounded-full transition-all duration-500"
                    style={{ width: `${pendingPercent}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 text-sm font-medium text-[#1F1F28]">
                    <FontAwesomeIcon icon={faBan} className="text-slate-600" />
                    <span>Comptes suspendus</span>
                  </div>
                  <span className="text-sm font-semibold text-slate-600">{suspendedPercent}%</span>
                </div>
                <div className="w-full h-3 bg-[#F1F2F4] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-slate-500 rounded-full transition-all duration-500"
                    style={{ width: `${suspendedPercent}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#ECECF1] rounded-3xl shadow-sm p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-11 h-11 rounded-2xl bg-[#FFE5E7] flex items-center justify-center text-[#E71C24]">
                <FontAwesomeIcon icon={faNewspaper} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-[#1F1F28]">Résumé rapide</h2>
                <p className="text-sm text-[#6B7280]">Indicateurs clés</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="rounded-2xl bg-[#F8F8FA] border border-[#ECECF1] p-4">
                <p className="text-xs uppercase tracking-wide text-[#6B7280]">Total comptes</p>
                <p className="text-2xl font-bold text-[#1F1F28] mt-1">{totalUsers}</p>
              </div>

              <div className="rounded-2xl bg-[#FFF5F5] border border-[#F8D7DA] p-4">
                <p className="text-xs uppercase tracking-wide text-[#BF1F25]">Taux d’activation</p>
                <p className="text-2xl font-bold text-[#E71C24] mt-1">{activePercent}%</p>
              </div>

              <div className="rounded-2xl bg-[#F8F8FA] border border-[#ECECF1] p-4">
                <p className="text-xs uppercase tracking-wide text-[#6B7280]">Publications récentes</p>
                <p className="text-2xl font-bold text-[#1F1F28] mt-1">{recentPubs.length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom tables */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {/* Recent users */}
          <div className="bg-white border border-[#ECECF1] rounded-3xl shadow-sm overflow-hidden">
            <div className="px-6 py-5 border-b border-[#ECECF1] flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-[#1F1F28]">Derniers utilisateurs</h3>
                <p className="text-sm text-[#6B7280]">Les 5 comptes les plus récents</p>
              </div>
            </div>

            <div className="divide-y divide-[#F1F2F4]">
              {recentUsers.length === 0 ? (
                <div className="px-6 py-10 text-center text-sm text-[#6B7280]">
                  Aucun utilisateur trouvé
                </div>
              ) : (
                recentUsers.map((u) => (
                  <div key={u.id} className="px-6 py-4 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-full bg-[#E71C24] text-white flex items-center justify-center font-semibold shadow-sm flex-shrink-0">
                        {getUserInitial(u.name)}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#1F1F28] truncate">{u.name}</p>
                        <p className="text-xs text-[#6B7280] truncate">{u.email}</p>
                      </div>
                    </div>

                    <span className={`text-xs font-semibold px-3 py-1 rounded-full ${getStatusStyle(u.status)}`}>
                      {u.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Recent publications */}
          <div className="bg-white border border-[#ECECF1] rounded-3xl shadow-sm overflow-hidden">
            <div className="px-6 py-5 border-b border-[#ECECF1] flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-[#1F1F28]">Dernières publications</h3>
                <p className="text-sm text-[#6B7280]">Les plus récentes sur la plateforme</p>
              </div>
            </div>

            {/* Pagination logic */}
            <div className="divide-y divide-[#F1F2F4]">
              {recentPubs.length === 0 ? (
                <div className="px-6 py-10 text-center text-sm text-[#6B7280]">
                  Aucune publication trouvée
                </div>
              ) : (
                <>
                  {recentPubs.slice((currentPage - 1) * 5, currentPage * 5).map((p) => (
                    <div key={p.id} className="px-6 py-4 flex items-center justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-[#1F1F28] truncate">{p.title}</p>
                        <p className="text-xs text-[#6B7280] mt-1">{fmtDate(p.created_at)}</p>
                      </div>

                      <span className={`text-xs font-semibold px-3 py-1 rounded-full ${getPubStatusStyle(p.is_published)}`}>
                        {p.is_published ? 'Publié' : 'Brouillon'}
                      </span>
                    </div>
                  ))}

                  {/* Pagination controls */}
                  <div className="flex items-center justify-between px-6 py-4">
                    <button
                      onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                      disabled={currentPage === 1}
                      className={`px-4 py-2 rounded-lg text-sm font-semibold ${
                        currentPage === 1
                          ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                          : 'bg-[#E71C24] text-white hover:bg-[#BF1F25]'
                      }`}
                    >
                      Précédent
                    </button>

                    <span className="text-sm font-medium text-[#6B7280]">
                      Page {currentPage} sur {Math.ceil(recentPubs.length / 5)}
                    </span>

                    <button
                      onClick={() =>
                        setCurrentPage((prev) => Math.min(prev + 1, Math.ceil(recentPubs.length / 5)))
                      }
                      disabled={currentPage === Math.ceil(recentPubs.length / 5)}
                      className={`px-4 py-2 rounded-lg text-sm font-semibold ${
                        currentPage === Math.ceil(recentPubs.length / 5)
                          ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                          : 'bg-[#E71C24] text-white hover:bg-[#BF1F25]'
                      }`}
                    >
                      Suivant
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}