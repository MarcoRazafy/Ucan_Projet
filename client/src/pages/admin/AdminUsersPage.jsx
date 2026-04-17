import { useState, useEffect, useCallback } from 'react';
import { adminApi } from '../../services/api';
import { fmtDate, statusBadgeClass, statusLabel } from '../../utils/helpers';
import Alert from '../../components/Alert';
import Spinner from '../../components/Spinner';
import EmptyState from '../../components/EmptyState';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faUsers,
  faUserCheck,
  faUserClock,
  faUserSlash,
  faMagnifyingGlass,
  faGlobe,
  faCalendarDays,
  faHourglassHalf,
  faChartLine,
  faCircleCheck,
  faClock,
  faBan,
  faArrowTrendUp,
  faUserGear,
} from '@fortawesome/free-solid-svg-icons';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [actionErr, setActionErr] = useState(''); 
  const limit = 10;

  
  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit });
    if (search) params.set('search', search);
    if (status) params.set('status', status);

    const r = await adminApi.getUsers(params);
    if (r.ok) {
      setUsers(r.data.users || []);
      setTotal(r.data.total || 0);
    }
    setLoading(false);
  }, [page, search, status]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    adminApi.getUserStats().then((r) => {
      if (r.ok) setStats(r.data);
    });
  }, []);

  async function doAction(fn) {
    setActionErr('');
    const r = await fn();
    if (!r.ok) setActionErr(r.data?.error || 'Une erreur est survenue');
    else {
      load();
      const statsR = await adminApi.getUserStats();
      if (statsR.ok) setStats(statsR.data);
    }
  }

  const totalUsers = Number(
    stats?.total_users ?? stats?.total ?? total ?? 0
  );
  const activeUsers = Number(
    stats?.users_active ?? stats?.active ?? 0
  );
  const pendingUsers = Number(
    stats?.users_pending ?? stats?.pending ?? 0
  );
  const suspendedUsers = Number(
    stats?.users_suspended ?? stats?.suspended ?? 0
  );

  const activePercent = totalUsers ? Math.round((activeUsers / totalUsers) * 100) : 0;
  const pendingPercent = totalUsers ? Math.round((pendingUsers / totalUsers) * 100) : 0;
  const suspendedPercent = totalUsers ? Math.round((suspendedUsers / totalUsers) * 100) : 0;

  const statCards = [
    {
      label: 'Total utilisateurs',
      value: totalUsers,
      icon: faUsers,
      iconBg: 'bg-red-100',
      iconColor: 'text-[#E71C24]',
      border: 'border-red-100',
      stat: 'Vue globale',
    },
    {
      label: 'Actifs',
      value: activeUsers,
      icon: faUserCheck,
      iconBg: 'bg-green-100',
      iconColor: 'text-green-600',
      border: 'border-green-100',
      stat: `${activePercent}% du total`,
    },
    {
      label: 'En attente',
      value: pendingUsers,
      icon: faUserClock,
      iconBg: 'bg-amber-100',
      iconColor: 'text-amber-600',
      border: 'border-amber-100',
      stat: `${pendingPercent}% du total`,
    },
    {
      label: 'Suspendus',
      value: suspendedUsers,
      icon: faUserSlash,
      iconBg: 'bg-slate-200',
      iconColor: 'text-slate-600',
      border: 'border-slate-200',
      stat: `${suspendedPercent}% du total`,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8F8FA] p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="rounded-3xl bg-white border border-[#ECECF1] shadow-sm px-6 py-6 md:px-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[#BF1F25] mb-2">Administration UCAN</p>
              <h1 className="text-3xl font-bold text-[#1F1F28]">Utilisateurs</h1>
              <p className="text-sm text-[#6B7280] mt-2">
                Gestion des comptes membres, suivi des statuts et pilotage des accès.
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-2xl bg-[#FFF5F5] border border-[#F8D7DA] px-4 py-3">
              <div className="w-11 h-11 rounded-xl bg-[#E71C24] flex items-center justify-center text-white">
                <FontAwesomeIcon icon={faChartLine} />
              </div>
              <div>
                <p className="text-xs text-[#6B7280]">Taux d’activation</p>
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
                <span>{item.stat}</span>
              </div>
            </div>
          ))}
        </div>

      

        {actionErr && (
          <Alert type="error" onClose={() => setActionErr('')}>
            {actionErr}
          </Alert>
        )}

        {/* Users table */}
        <div className="bg-white border border-[#ECECF1] rounded-3xl shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-[#ECECF1] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-[#1F1F28]">Liste des utilisateurs</h3>
              <p className="text-sm text-[#6B7280]">Recherche, filtrage et gestion des comptes</p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative">
                <FontAwesomeIcon
                  icon={faMagnifyingGlass}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF] text-sm"
                />
                <input
                  placeholder="Rechercher..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  className="w-full sm:w-64 rounded-xl border border-[#E5E7EB] bg-white py-2.5 pl-10 pr-4 text-sm text-[#1F1F28] placeholder-[#9CA3AF] outline-none focus:border-[#E71C24]"
                />
              </div>

              <select
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setPage(1);
                }}
                className="rounded-xl border border-[#E5E7EB] bg-white px-4 py-2.5 text-sm text-[#1F1F28] outline-none focus:border-[#E71C24]"
              >
                <option value="">Tous les statuts</option>
                <option value="PENDING">En attente</option>
                <option value="ACTIVE">Actif</option>
                <option value="SUSPENDED">Suspendu</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-16">
              <Spinner color="black" size="md" />
            </div>
          ) : users.length === 0 ? (
            <div className="py-14">
              <EmptyState
                icon="👥"
                title="Aucun utilisateur"
                sub="Aucun utilisateur ne correspond à votre recherche"
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead className="bg-[#FCFCFD]">
                  <tr className="border-b border-[#ECECF1]">
                    <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-[#6B7280]">
                      Utilisateur
                    </th>
                    <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-[#6B7280]">
                      Pays
                    </th>
                    <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-[#6B7280]">
                      Statut
                    </th>
                    <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-[#6B7280]">
                      Inscription date
                    </th>
                    <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-[#6B7280]">
                      Expiration date
                    </th>
                    <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-[#6B7280]">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#F1F2F4]">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-[#FAFAFB] transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3 min-w-[220px]">
                          <div className="w-11 h-11 rounded-full bg-[#E71C24] text-white flex items-center justify-center font-semibold shadow-sm flex-shrink-0">
                            {u.name?.charAt(0)?.toUpperCase() || '?'}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[#1F1F28] truncate">
                              {u.name || '—'}
                            </p>
                            <p className="text-xs text-[#6B7280] truncate">
                              {u.email || '—'}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <div className="inline-flex items-center gap-2 text-sm text-[#4B5563]">
                          <FontAwesomeIcon icon={faGlobe} className="text-[#9CA3AF]" />
                          <span>{u.country || '—'}</span>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span className={statusBadgeClass(u.status)}>
                          {statusLabel(u.status)}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="inline-flex items-center gap-2 text-sm text-[#4B5563] whitespace-nowrap">
                          <FontAwesomeIcon icon={faCalendarDays} className="text-[#9CA3AF]" />
                          <span>{fmtDate(u.created_at)}</span>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <div className="inline-flex items-center gap-2 text-sm text-[#4B5563] whitespace-nowrap">
                          <FontAwesomeIcon icon={faHourglassHalf} className="text-[#9CA3AF]" />
                          <span>
                            {u.subscription_expires_at
                              ? fmtDate(u.subscription_expires_at)
                              : '—'}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex flex-wrap gap-2 min-w-[220px]">
                          {u.status !== 'ACTIVE' && u.status !== 'DELETED' && (
                            <button
                              className="rounded-lg bg-green-600 px-3 py-2 text-xs font-semibold text-white hover:bg-green-700 transition"
                              onClick={() => {
                                const value = window.prompt("Durée d'activation en jours (1 à 365)", "30");
                                if (value === null) return;

                                const duration = Number(value);

                                if (!Number.isInteger(duration) || duration < 1 || duration > 365) {
                                  setActionErr("Veuillez saisir un nombre de jours entre 1 et 365.");
                                  return;
                                }

                                doAction(() => adminApi.activateUser(u.id, duration));
                              }}
                            >
                              Activer
                            </button>
                          )}

                          {u.status === 'ACTIVE' && (
                            <button
                              className="rounded-lg bg-slate-700 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition"
                              onClick={() => doAction(() => adminApi.suspendUser(u.id))}
                            >
                              Désactiver
                            </button>
                          )}

                          {u.status !== 'DELETED' && (
                            <button
                              className="rounded-lg border border-[#FCA5A5] bg-white px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 transition"
                              onClick={() => {
                                if (confirm('Supprimer cet utilisateur ?')) {
                                  doAction(() => adminApi.deleteUser(u.id));
                                }
                              }}
                            >
                              Supprimer
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="flex flex-col gap-3 border-t border-[#ECECF1] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <button
              className="rounded-xl border border-[#E5E7EB] bg-white px-4 py-2 text-sm font-medium text-[#374151] hover:bg-[#F9FAFB] disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              ← Précédent
            </button>

            <span className="text-sm text-[#6B7280]">
              Page {page} · {total} utilisateur(s)
            </span>

            <button
              className="rounded-xl border border-[#E5E7EB] bg-white px-4 py-2 text-sm font-medium text-[#374151] hover:bg-[#F9FAFB] disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={page * limit >= total}
              onClick={() => setPage((p) => p + 1)}
            >
              Suivant →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}