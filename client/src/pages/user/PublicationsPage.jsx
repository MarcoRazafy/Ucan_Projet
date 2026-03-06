import { useState, useEffect, useCallback } from 'react';
import { userApi } from '../../services/api';
import { fmtDate, catLabel, catBadgeClass } from '../../utils/helpers';
import Alert from '../../components/Alert';
import EmptyState from '../../components/EmptyState';
import Spinner from '../../components/Spinner';

const CATS = [
  { value: '', label: 'Tout' },
  { value: 'IMMIGRATION', label: 'Immigration' },
  { value: 'JOB', label: 'Emploi' },
  { value: 'ETUDE', label: 'Études' },
];

export default function PublicationsPage() {
  const [pubs, setPubs] = useState([]);
  const [total, setTotal] = useState(0);
  const [cat, setCat] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);
  const limit = 10;

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit });
    if (cat) params.set('category', cat);
    const r = await userApi.getPublications(params);
    if (r.ok) { setPubs(r.data.publications || []); setTotal(r.data.total || 0); setError(''); }
    else setError(r.data?.error || 'Accès refusé — compte non actif ou abonnement expiré');
    setLoading(false);
  }, [page, cat]);

  useEffect(() => { load(); }, [load]);

  if (selected) {
    return (
      <div className="max-w-3xl mx-auto">
        <button onClick={() => setSelected(null)} className="btn-secondary mb-5">← Retour</button>
        <div className="card p-6">
          <div className="flex items-center gap-2 mb-3">
            <span className={catBadgeClass(selected.category)}>{catLabel(selected.category)}</span>
            <span className="text-xs text-gray-400">{fmtDate(selected.created_at)}</span>
          </div>
          <h1 className="text-xl font-bold text-gray-900 mb-4">{selected.title}</h1>
          {selected.image_url && (
            <img src={`/uploads/${selected.image_url}`} alt="" className="w-full h-48 object-cover rounded-lg mb-4" />
          )}
          <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{selected.content || selected.body}</p>
          <div className="flex gap-3 mt-5 pt-5 border-t border-gray-100">
            {selected.webinar_link && (
              <a href={selected.webinar_link} target="_blank" rel="noreferrer" className="btn-primary text-xs">
                📹 Rejoindre le webinaire
              </a>
            )}
            {selected.consultation_link && (
              <a href={selected.consultation_link} target="_blank" rel="noreferrer" className="btn-outline-primary text-xs">
                📅 Prendre rendez-vous
              </a>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="page-header">
        <h1 className="page-title">Publications</h1>
        <p className="page-sub">Guides, offres d'emploi et ressources pour votre projet d'immigration</p>
      </div>

      {error && <Alert type="error">{error}</Alert>}

      <div className="flex gap-2 mb-5 flex-wrap">
        {CATS.map(c => (
          <button
            key={c.value}
            onClick={() => { setCat(c.value); setPage(1); }}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${cat === c.value ? 'bg-[#C0392B] text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-gray-300'}`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Spinner color="red" size="md" /></div>
      ) : pubs.length === 0 ? (
        <EmptyState icon="📭" title="Aucune publication" sub="Revenez plus tard ou changez de catégorie" />
      ) : (
        <div className="space-y-3">
          {pubs.map(p => (
            <div
              key={p.id}
              className="card p-5 cursor-pointer hover:shadow-md transition-all hover:border-[#C0392B]/30 group"
              onClick={() => setSelected(p)}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={catBadgeClass(p.category)}>{catLabel(p.category)}</span>
                    <span className="text-xs text-gray-400">{fmtDate(p.created_at)}</span>
                    {p.webinar_link && <span className="text-[10px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full font-semibold">Webinaire</span>}
                    {p.consultation_link && <span className="text-[10px] bg-green-50 text-green-700 px-2 py-0.5 rounded-full font-semibold">Consultation</span>}
                  </div>
                  <h3 className="font-bold text-gray-900 mb-1.5 group-hover:text-[#C0392B] transition-colors">{p.title}</h3>
                  <p className="text-sm text-gray-500 line-clamp-2 leading-relaxed">{(p.content || p.body || '').slice(0, 160)}</p>
                </div>
                <span className="text-gray-300 group-hover:text-[#C0392B] transition-colors text-xl flex-shrink-0">›</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {total > limit && (
        <div className="flex items-center justify-between mt-5 pt-4 border-t border-gray-200">
          <button className="btn-secondary" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>← Précédent</button>
          <span className="text-xs text-gray-500">Page {page} · {total} publication(s)</span>
          <button className="btn-secondary" disabled={page * limit >= total} onClick={() => setPage(p => p + 1)}>Suivant →</button>
        </div>
      )}
    </div>
  );
}
