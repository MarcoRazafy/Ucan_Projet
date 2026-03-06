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
  faUser,
  faNewspaper,
  faCircleCheck,
  faFileLines,
} from '@fortawesome/free-solid-svg-icons';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [recentUsers, setRecentUsers] = useState([]);
  const [recentPubs, setRecentPubs] = useState([]);
  const [loading, setLoading] = useState(true);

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

  const statCards = stats
    ? [
        {
          label: 'Utilisateurs',
          value: stats.total,
          icon: faUsers,
          iconBg: 'bg-red-50',
          iconColor: 'text-[#E71C24]',
        },
        {
          label: 'Actifs',
          value: stats.active,
          icon: faUserCheck,
          iconBg: 'bg-green-50',
          iconColor: 'text-green-600',
        },
        {
          label: 'En attente',
          value: stats.pending,
          icon: faUserClock,
          iconBg: 'bg-amber-50',
          iconColor: 'text-amber-600',
        },
        {
          label: 'Suspendus',
          value: stats.suspended,
          icon: faUserSlash,
          iconBg: 'bg-rose-50',
          iconColor: 'text-rose-600',
        },
      ]
    : [];

  const getStatusStyle = (status) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-green-100 text-green-700';
      case 'PENDING':
        return 'bg-amber-100 text-amber-700';
      case 'SUSPENDED':
        return 'bg-rose-100 text-rose-700';
      case 'DELETED':
        return 'bg-gray-100 text-gray-600';
      default:
        return 'bg-gray-100 text-gray-600';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Spinner color="black" size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F8FA] p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="rounded-3xl border border-[#ECECF1] bg-white px-6 py-6 shadow-sm md:px-8">
          <h1 className="text-2xl md:text-3xl font-bold text-[#1F1F28]">
            Dashboard administrateur
          </h1>
          <p className="mt-2 text-sm md:text-base text-[#6B7280]">
            Vue d’ensemble de la plateforme UCAN, des utilisateurs et des publications récentes.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {statCards.map((s) => (
            <div
              key={s.label}
              className="rounded-2xl border border-[#ECECF1] bg-white p-5 shadow-sm transition hover:shadow-md"
            >
              <div
                className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl ${s.iconBg}`}
              >
                <FontAwesomeIcon icon={s.icon} className={`text-lg ${s.iconColor}`} />
              </div>

              <div className="text-3xl font-bold text-[#1F1F28]">
                {s.value ?? '—'}
              </div>
              <div className="mt-1 text-sm text-[#6B7280]">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Content */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* Recent users */}
          <div className="overflow-hidden rounded-3xl border border-[#ECECF1] bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-[#ECECF1] px-6 py-4">
              <div>
                <h3 className="text-lg font-semibold text-[#1F1F28]">
                  Derniers utilisateurs
                </h3>
                <p className="text-sm text-[#6B7280]">
                  Aperçu des comptes récemment enregistrés
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50">
                <FontAwesomeIcon icon={faUser} className="text-[#E71C24]" />
              </div>
            </div>

            <div className="divide-y divide-[#F1F1F4]">
              {recentUsers.length === 0 ? (
                <div className="px-6 py-10 text-center text-sm text-[#6B7280]">
                  Aucun utilisateur
                </div>
              ) : (
                recentUsers.map((u) => (
                  <div
                    key={u.id}
                    className="flex items-center justify-between gap-4 px-6 py-4"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#E71C24] text-sm font-bold text-white shrink-0">
                        {u.name?.charAt(0)?.toUpperCase() || '?'}
                      </div>

                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-[#1F1F28]">
                          {u.name}
                        </div>
                        <div className="truncate text-sm text-[#6B7280]">
                          {u.email}
                        </div>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                        u.status
                      )}`}
                    >
                      {u.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Recent publications */}
          <div className="overflow-hidden rounded-3xl border border-[#ECECF1] bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-[#ECECF1] px-6 py-4">
              <div>
                <h3 className="text-lg font-semibold text-[#1F1F28]">
                  Dernières publications
                </h3>
                <p className="text-sm text-[#6B7280]">
                  Publications ajoutées récemment sur la plateforme
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50">
                <FontAwesomeIcon icon={faNewspaper} className="text-[#E71C24]" />
              </div>
            </div>

            <div className="divide-y divide-[#F1F1F4]">
              {recentPubs.length === 0 ? (
                <div className="px-6 py-10 text-center text-sm text-[#6B7280]">
                  Aucune publication
                </div>
              ) : (
                recentPubs.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-4 px-6 py-4"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="mt-1 flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFF1F2] shrink-0">
                        <FontAwesomeIcon
                          icon={faFileLines}
                          className="text-[#E71C24] text-sm"
                        />
                      </div>

                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-[#1F1F28]">
                          {p.title}
                        </div>
                        <div className="text-sm text-[#6B7280]">
                          {fmtDate(p.created_at)}
                        </div>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                        p.is_published
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {p.is_published && (
                        <FontAwesomeIcon icon={faCircleCheck} className="text-[10px]" />
                      )}
                      {p.is_published ? 'Publié' : 'Brouillon'}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}