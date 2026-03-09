import { useState, useEffect, useCallback } from 'react';
import { userApi } from '../../services/api';
import { fmtDate, catLabel, catBadgeClass } from '../../utils/helpers';
import Alert from '../../components/Alert';
import EmptyState from '../../components/EmptyState';
import Spinner from '../../components/Spinner';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faUserTie,
  faImage,
  faCalendarDays,
  faChevronDown,
  faChevronUp,
} from '@fortawesome/free-solid-svg-icons';

const CATS = [
  { value: '', label: 'Tout' },
  { value: 'IMMIGRATION', label: 'Immigration' },
  { value: 'JOB', label: 'Emploi' },
  { value: 'ETUDE', label: 'Études' },
];

function PublicationCard({ publication }) {
  const [expanded, setExpanded] = useState(false);

  const text = publication.body || publication.content || '';
  const shouldClamp = text.split('\n').length > 7; // Vérifie si le texte dépasse 7 lignes

  return (
    <article className="rounded-[24px] border border-[#ECECF1] bg-white shadow-[0_8px_24px_rgba(0,0,0,0.05)]">
      <div className="p-5 md:p-6">
        {/* Header profil admin */}
        <div className="mb-4 flex items-start gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FDEDEE] text-[#E71C24]">
            <FontAwesomeIcon icon={faUserTie} className="text-lg" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-bold text-[#1F1F28] md:text-base">
                Admin UCAN
              </h3>
              <span className={catBadgeClass(publication.category)}>
                {catLabel(publication.category)}
              </span>
            </div>

            <div className="mt-1 inline-flex items-center gap-2 text-xs text-[#6B7280] md:text-sm">
              <FontAwesomeIcon icon={faCalendarDays} className="text-[12px]" />
              <span>{fmtDate(publication.created_at)}</span>
            </div>
          </div>
        </div>

        {/* Titre */}
        <h2 className="mb-3 text-xl font-bold leading-tight text-[#1F1F28] md:text-2xl">
          {publication.title}
        </h2>

        {/* Légende */}
        {text && (
          <div className="mb-4">
            <p
              className={`whitespace-pre-wrap text-sm leading-7 text-[#374151] md:text-[15px] ${
                !expanded && shouldClamp ? 'line-clamp-7' : ''
              }`}
              style={{
                display: '-webkit-box',
                WebkitBoxOrient: 'vertical',
                WebkitLineClamp: !expanded && shouldClamp ? 7 : 'unset',
                overflow: !expanded && shouldClamp ? 'hidden' : 'visible',
              }}
            >
              {text}
            </p>

            {shouldClamp && (
              <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-[#E71C24] transition hover:text-[#BF1F25]"
              >
                {expanded ? (
                  <>
                    Voir moins
                    <FontAwesomeIcon icon={faChevronUp} className="text-xs" />
                  </>
                ) : (
                  <>
                    Voir plus
                    <FontAwesomeIcon icon={faChevronDown} className="text-xs" />
                  </>
                )}
              </button>
            )}
          </div>
        )}

        {/* Image */}
        {publication.image_url && (
          <div className="overflow-hidden rounded-[20px] border border-[#F1F1F4] bg-[#FAFAFB]">
            <img
              src={publication.image_url}
              alt={publication.title || 'Publication'}
              className="h-auto max-h-[560px] w-full object-cover"
            />
          </div>
        )}

        {/* Fallback si pas d'image */}
        {!publication.image_url && (
          <div className="mt-2 flex h-[180px] w-full items-center justify-center rounded-[20px] border border-dashed border-[#E5E7EB] bg-[#FAFAFB] text-[#9CA3AF]">
            <div className="flex items-center gap-2 text-sm font-medium">
              <FontAwesomeIcon icon={faImage} />
              <span>Aucune image</span>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}

export default function PublicationsPage() {
  const [pubs, setPubs] = useState([]);
  const [total, setTotal] = useState(0);
  const [cat, setCat] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const limit = 10;

  const load = useCallback(async () => {
    setLoading(true);

    const params = new URLSearchParams({ page, limit });
    if (cat) params.set('category', cat);

    const r = await userApi.getPublications(params);

    if (r.ok) {
      setPubs(r.data.publications || []);
      setTotal(r.data.total || 0);
      setError('');
    } else {
      setError(r.data?.error || 'Accès refusé — compte non actif ou abonnement expiré');
    }

    setLoading(false);
  }, [page, cat]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="mx-auto max-w-4xl">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-[#1F1F28] md:text-4xl">
          Publications
        </h1>
        <p className="mt-2 text-sm text-[#6B7280] md:text-base">
          Guides, opportunités et ressources pour votre projet avec UCAN
        </p>
      </div>

      {error && <Alert type="error">{error}</Alert>}

      {/* Filtres */}
      <div className="mb-6 flex flex-wrap gap-2">
        {CATS.map((c) => (
          <button
            key={c.value}
            onClick={() => {
              setCat(c.value);
              setPage(1);
            }}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              cat === c.value
                ? 'bg-[#E71C24] text-white shadow-sm'
                : 'border border-[#E5E7EB] bg-white text-[#4B5563] hover:border-[#E71C24] hover:text-[#E71C24]'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Liste */}
      {loading ? (
        <div className="flex justify-center py-14">
          <Spinner color="red" size="md" />
        </div>
      ) : pubs.length === 0 ? (
        <EmptyState
          icon="📭"
          title="Aucune publication"
          sub="Revenez plus tard ou changez de catégorie"
        />
      ) : (
        <div className="space-y-6">
          {pubs.map((p) => (
            <PublicationCard key={p.id} publication={p} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {total > limit && (
        <div className="mt-6 flex flex-col gap-3 border-t border-[#ECECF1] pt-5 sm:flex-row sm:items-center sm:justify-between">
          <button
            className="rounded-xl border border-[#E5E7EB] bg-white px-4 py-2 text-sm font-medium text-[#374151] transition hover:bg-[#F9FAFB] disabled:cursor-not-allowed disabled:opacity-50"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            ← Précédent
          </button>

          <span className="text-sm text-[#6B7280]">
            Page {page} · {total} publication(s)
          </span>

          <button
            className="rounded-xl border border-[#E5E7EB] bg-white px-4 py-2 text-sm font-medium text-[#374151] transition hover:bg-[#F9FAFB] disabled:cursor-not-allowed disabled:opacity-50"
            disabled={page * limit >= total}
            onClick={() => setPage((p) => p + 1)}
          >
            Suivant →
          </button>
        </div>
      )}
    </div>
  );
}