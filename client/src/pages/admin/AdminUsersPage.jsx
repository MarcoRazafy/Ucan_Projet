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
  faFilter,
  faTrash,
  faCheckCircle,
  faRotateRight,
  faGlobe,
  faEnvelope,
  faCalendarDays,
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
    else load();
  }

  const statCards = stats
    ? [
        {
          label: 'Total utilisateurs',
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

  return (
    <div className="min-h-screen bg-[#F8F8FA] p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="rounded-3xl border border-[#ECECF1] bg-white px-6 py-6 shadow-sm md:px-8">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-[#1F1F28]">
                Gestion des utilisateurs
              </h1>
              <p className="mt-2 text-sm md:text-base text-[#6B7280]">
                Suivi, recherche et gestion des comptes membres de la plateforme UCAN.
              </p>
            </div>

            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50">
              <FontAwesomeIcon icon={faUsers} className="text-xl text-[#E71C24]" />
            </div>
          </div>
        </div>

        {/* Stats */}
        {stats && (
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
        )}

        {actionErr && (
          <Alert type="error" onClose={() => setActionErr('')}>
            {actionErr}
          </Alert>
        )}

        {/* Main card */}
        <div className="overflow-hidden rounded-3xl border border-[#ECECF1] bg-white shadow-sm">
          {/* Top bar */}
          <div className="flex flex-col gap-4 border-b border-[#ECECF1] px-5 py-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-[#1F1F28]">
                Liste des utilisateurs
              </h2>
              <p className="text-sm text-[#6B7280]">
                {total} utilisateur(s) trouvé(s)
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              {/* Search */}
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-[#9CA3AF]">
                  <FontAwesomeIcon icon={faMagnifyingGlass} />
                </span>
                <input
                  placeholder="Rechercher un utilisateur..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  className="w-full rounded-xl border border-[#E5E7EB] bg-white py-2.5 pl-10 pr-4 text-sm text-[#1F1F28] outline-none transition focus:border-[#E71C24] sm:w-72"
                />
              </div>

              {/* Filter */}
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-[#9CA3AF]">
                  <FontAwesomeIcon icon={faFilter} />
                </span>
                <select
                  value={status}
                  onChange={(e) => {
                    setStatus(e.target.value);
                    setPage(1);
                  }}
                  className="w-full appearance-none rounded-xl border border-[#E5E7EB] bg-white py-2.5 pl-10 pr-10 text-sm text-[#1F1F28] outline-none transition focus:border-[#E71C24] sm:w-56"
                >
                  <option value="">Tous les statuts</option>
                  <option value="PENDING">En attente</option>
                  <option value="ACTIVE">Actif</option>
                  <option value="SUSPENDED">Suspendu</option>
                </select>
              </div>
            </div>
          </div>

          {/* Table / content */}
          {loading ? (
            <div className="flex justify-center py-16">
              <Spinner color="black" size="md" />
            </div>
          ) : users.length === 0 ? (
            <div className="py-16">
              <EmptyState
                icon="👥"
                title="Aucun utilisateur"
                sub="Aucun utilisateur ne correspond à votre recherche"
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead>
                  <tr className="border-b border-[#ECECF1] bg-[#FCFCFD]">
                    {['Utilisateur', 'Pays', 'Statut', 'Inscription', 'Actions'].map((h) => (
                      <th
                        key={h}
                        className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-[#6B7280] whitespace-nowrap"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {users.map((u) => (
                    <tr
                      key={u.id}
                      className="border-b border-[#F1F1F4] transition hover:bg-[#FAFAFB]"
                    >
                      {/* User */}
                      <td className="px-5 py-4 align-top">
                        <div className="flex items-start gap-3 min-w-[260px]">
                          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#E71C24] text-sm font-bold text-white shrink-0">
                            {u.name?.charAt(0)?.toUpperCase() || '?'}
                          </div>

                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-[#1F1F28] truncate">
                              {u.name || 'Sans nom'}
                            </div>

                            <div className="mt-1 flex items-center gap-2 text-sm text-[#6B7280] truncate">
                              <FontAwesomeIcon icon={faEnvelope} className="text-xs" />
                              <span className="truncate">{u.email}</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Country */}
                      <td className="px-5 py-4 align-top whitespace-nowrap">
                        <div className="inline-flex items-center gap-2 text-sm text-[#4B5563]">
                          <FontAwesomeIcon icon={faGlobe} className="text-[#9CA3AF]" />
                          {u.country || '—'}
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-5 py-4 align-top whitespace-nowrap">
                        <span className={statusBadgeClass(u.status)}>
                          {statusLabel(u.status)}
                        </span>
                      </td>

                      {/* Created at */}
                      <td className="px-5 py-4 align-top whitespace-nowrap">
                        <div className="inline-flex items-center gap-2 text-sm text-[#6B7280]">
                          <FontAwesomeIcon
                            icon={faCalendarDays}
                            className="text-[#9CA3AF]"
                          />
                          {fmtDate(u.created_at)}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4 align-top">
                        <div className="flex flex-wrap gap-2 min-w-[240px]">
                          {u.status === 'PENDING' && (
                            <button
                              className="inline-flex items-center gap-2 rounded-xl bg-green-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-green-700"
                              onClick={() => doAction(() => adminApi.activateUser(u.id))}
                            >
                              <FontAwesomeIcon icon={faCheckCircle} />
                              Activer
                            </button>
                          )}

                          {u.status === 'ACTIVE' && (
                            <button
                              className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-3 py-2 text-xs font-semibold text-white transition hover:bg-amber-600"
                              onClick={() => doAction(() => adminApi.suspendUser(u.id))}
                            >
                              <FontAwesomeIcon icon={faUserSlash} />
                              Suspendre
                            </button>
                          )}

                          {u.status === 'SUSPENDED' && (
                            <button
                              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
                              onClick={() => doAction(() => adminApi.reactivateUser(u.id))}
                            >
                              <FontAwesomeIcon icon={faRotateRight} />
                              Réactiver
                            </button>
                          )}

                          {u.status !== 'DELETED' && (
                            <button
                              className="inline-flex items-center gap-2 rounded-xl bg-[#E71C24] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#BF1F25]"
                              onClick={() => {
                                if (confirm('Supprimer cet utilisateur ?')) {
                                  doAction(() => adminApi.deleteUser(u.id));
                                }
                              }}
                            >
                              <FontAwesomeIcon icon={faTrash} />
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

          {/* Pagination */}
          <div className="flex flex-col gap-3 border-t border-[#ECECF1] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <button
              className="rounded-xl border border-[#E5E7EB] bg-white px-4 py-2 text-sm font-medium text-[#374151] transition hover:bg-[#F9FAFB] disabled:cursor-not-allowed disabled:opacity-50"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              ← Précédent
            </button>

            <span className="text-sm text-[#6B7280]">
              Page <span className="font-semibold text-[#1F1F28]">{page}</span> ·{' '}
              {total} utilisateur(s)
            </span>

            <button
              className="rounded-xl border border-[#E5E7EB] bg-white px-4 py-2 text-sm font-medium text-[#374151] transition hover:bg-[#F9FAFB] disabled:cursor-not-allowed disabled:opacity-50"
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