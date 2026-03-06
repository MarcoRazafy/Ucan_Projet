import { useState, useEffect, useCallback } from 'react';
import { api } from '../api';

const CAT_LABELS = { IMMIGRATION: 'Immigration', JOB: 'Emploi', ETUDE: 'Études' };
const CAT_BADGES = { IMMIGRATION: 'badge-immigration', JOB: 'badge-job', ETUDE: 'badge-etude' };

export default function UserPublications({ userToken, onResponse }) {
  const [pubs, setPubs] = useState([]);
  const [total, setTotal] = useState(0);
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [error, setError] = useState('');
  const limit = 10;

  const load = useCallback(async () => {
    const params = new URLSearchParams({ page, limit });
    if (category) params.set('category', category);
    const r = await api.get(`/publications?${params}`, 'user');
    onResponse({ ...r, method: 'GET', path: `/api/publications?${params}` });
    if (r.ok) { setPubs(r.data.publications || []); setTotal(r.data.total || 0); setError(''); }
    else setError(r.data?.error || 'Accès refusé — compte non actif ou abonnement expiré');
  }, [page, category, onResponse]);

  useEffect(() => { if (userToken) load(); }, [userToken, load]);

  if (!userToken) return <div className="alert alert-warn">Connectez-vous pour accéder aux publications.</div>;

  return (
    <div>
      <div className="page-title">Publications</div>
      <div className="page-subtitle">Guides, offres d'emploi et ressources pour votre immigration</div>

      {error && <div className="alert alert-error">⚠ {error}</div>}

      <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
        {[{ value: '', label: 'Tout' }, { value: 'IMMIGRATION', label: 'Immigration' }, { value: 'JOB', label: 'Emploi' }, { value: 'ETUDE', label: 'Études' }].map((c) => (
          <button
            key={c.value}
            className={`btn ${category === c.value ? 'btn-primary' : 'btn-secondary'} btn-sm`}
            onClick={() => { setCategory(c.value); setPage(1); }}
          >
            {c.label}
          </button>
        ))}
        <button className="btn btn-secondary btn-sm" onClick={load} style={{ marginLeft: 'auto' }}>Rafraîchir</button>
      </div>

      {pubs.length === 0
        ? (
          <div className="empty-state" style={{ background: 'var(--white)', borderRadius: 12, border: '1px solid var(--gray-200)' }}>
            <div className="empty-state-icon">📭</div>
            <div className="empty-state-text">Aucune publication disponible</div>
          </div>
        )
        : pubs.map((p) => (
          <div key={p.id} className="pub-card">
            <div className="pub-meta">
              <span className={`badge ${CAT_BADGES[p.category] || 'badge-cat'}`}>{CAT_LABELS[p.category] || p.category}</span>
              <span>{new Date(p.created_at).toLocaleDateString('fr-FR')}</span>
              {p.webinar_link && (
                <a href={p.webinar_link} target="_blank" rel="noreferrer" className="btn btn-outline btn-xs" style={{ textDecoration: 'none' }}>
                  Webinaire
                </a>
              )}
              {p.consultation_link && (
                <a href={p.consultation_link} target="_blank" rel="noreferrer" className="btn btn-outline btn-xs" style={{ textDecoration: 'none' }}>
                  Consultation
                </a>
              )}
            </div>
            <div className="pub-card-title">{p.title}</div>
            <div className="pub-body">{p.body}</div>
          </div>
        ))
      }

      {total > 0 && (
        <div className="pagination" style={{ marginTop: 16 }}>
          <button className="btn btn-secondary btn-sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            ← Précédent
          </button>
          <span className="page-info">Page {page} · {total} publication(s)</span>
          <button className="btn btn-secondary btn-sm" disabled={page * limit >= total} onClick={() => setPage((p) => p + 1)}>
            Suivant →
          </button>
        </div>
      )}
    </div>
  );
}
