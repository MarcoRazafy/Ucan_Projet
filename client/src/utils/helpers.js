export function fmtDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function fmtDateTime(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
}

export function fmtTime(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

export function getInitials(name) {
  if (!name) return 'U';
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

export function statusLabel(status) {
  const map = { ACTIVE: 'Actif', PENDING: 'En attente', SUSPENDED: 'Suspendu', DELETED: 'Supprimé' };
  return map[status] || status;
}

export function catLabel(cat) {
  const map = { IMMIGRATION: 'Immigration', JOB: 'Emploi', ETUDE: 'Études' };
  return map[cat] || cat;
}

export function catBadgeClass(cat) {
  const map = { IMMIGRATION: 'badge-immigration', JOB: 'badge-job', ETUDE: 'badge-etude' };
  return map[cat] || 'badge-immigration';
}

export function statusBadgeClass(status) {
  const map = { ACTIVE: 'badge-active', PENDING: 'badge-pending', SUSPENDED: 'badge-suspended', DELETED: 'badge-deleted' };
  return map[status] || 'badge-deleted';
}

export function timeAgo(iso) {
  if (!iso) return '';
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'À l\'instant';
  if (m < 60) return `Il y a ${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `Il y a ${h}h`;
  const d = Math.floor(h / 24);
  return `Il y a ${d}j`;
}
