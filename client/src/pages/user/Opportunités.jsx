import { useState, useEffect, useCallback } from 'react';
import { userApi } from '../../services/api';
import { fmtDate, catLabel, catBadgeClass } from '../../utils/helpers';
import Alert from '../../components/Alert';
import EmptyState from '../../components/EmptyState';
import Spinner from '../../components/Spinner';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCalendarDays,
  faChevronDown,
  faChevronUp,
  faArrowLeft,
} from '@fortawesome/free-solid-svg-icons';

// Seulement les catégories visibles
const CATS = [
  { value: '', label: 'Tout' },
  { value: 'JOB', label: 'Emploi' },
  { value: 'ETUDE', label: 'Étude' },
];

function PublicationCard({ publication, onClick }) {
  const [expanded, setExpanded] = useState(false);

  const text = publication.body || publication.content || '';
  const shouldClamp = text.split('\n').length > 7;

  return (
    <article
      onClick={() => onClick(publication)}
      className="cursor-pointer rounded-[24px] border border-[#ECECF1] bg-white shadow-[0_8px_24px_rgba(0,0,0,0.05)] transition hover:-translate-y-1 hover:shadow-[0_12px_30px_rgba(0,0,0,0.08)]"
    >
      <div className="p-5 md:p-6">
        <div className="mb-4 flex items-start gap-3">
          <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-[#FDEDEE] text-[#E71C24]">
            <img src="/logo.png" alt="UCAN" className="h-full w-full object-cover" />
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

        <h2 className="mb-3 text-xl font-bold leading-tight text-[#1F1F28] md:text-2xl">
          {publication.title}
        </h2>

        {text && (
          <div
            className="mb-4"
            onClick={(e) => e.stopPropagation()}
          >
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

        {publication.image_url && (
          <div className="overflow-hidden rounded-[20px] border border-[#F1F1F4] bg-[#FAFAFB]">
            <img
              src={publication.image_url}
              alt={publication.title || 'Publication'}
              className="h-auto max-h-[560px] w-full object-cover"
            />
          </div>
        )}
      </div>
    </article>
  );
}

function PublicationDetail({ publication, onBack }) {
  const [expanded, setExpanded] = useState(true);

  const text = publication.body || publication.content || '';
  const shouldClamp = text.split('\n').length > 7;

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 rounded-xl border border-[#E5E7EB] bg-white px-4 py-2 text-sm font-medium text-[#374151] transition hover:bg-[#F9FAFB]"
      >
        <FontAwesomeIcon icon={faArrowLeft} />
        Retour
      </button>

      <article className="rounded-[24px] border border-[#ECECF1] bg-white shadow-[0_8px_24px_rgba(0,0,0,0.05)]">
        <div className="p-5 md:p-6">
          <div className="mb-4 flex items-start gap-3">
            <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-[#FDEDEE] text-[#E71C24]">
              <img src="/logo.png" alt="UCAN" className="h-full w-full object-cover" />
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

          <h2 className="mb-4 text-2xl font-bold leading-tight text-[#1F1F28] md:text-3xl">
            {publication.title}
          </h2>

          {text && (
            <div className="mb-5">
              <p className="whitespace-pre-wrap text-sm leading-7 text-[#374151] md:text-[15px]">
                {expanded || !shouldClamp ? text : `${text.slice(0, 500)}...`}
              </p>
            </div>
          )}

          {publication.image_url && (
            <div className="overflow-hidden rounded-[20px] border border-[#F1F1F4] bg-[#FAFAFB]">
              <img
                src={publication.image_url}
                alt={publication.title || 'Publication'}
                className="h-auto max-h-[700px] w-full object-cover"
              />
            </div>
          )}
        </div>
      </article>
    </div>
  );
}

export default function PublicationsPage() {
  const [pubs, setPubs] = useState([]);
  const [filteredPubs, setFilteredPubs] = useState([]);
  const [selectedPublication, setSelectedPublication] = useState(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const limit = 10;

  const load = useCallback(async () => {
    setLoading(true);

    const params = new URLSearchParams({ page, limit });
    const r = await userApi.getPublications(params);

    if (r.ok) {
      const publications = r.data.publications || [];
      setPubs(publications);
      setTotal(publications.length);
      setError('');
    } else {
      setError(r.data?.error || 'Accès refusé — compte non actif ou abonnement expiré');
    }

    setLoading(false);
  }, [page]);

  useEffect(() => {
    load();

    const interval = setInterval(() => {
      load();
    }, 100000);

    const handleFocus = () => {
      load();
    };

    window.addEventListener('focus', handleFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', handleFocus);
    };
  }, [load]);

  useEffect(() => {
    let filtered = [...pubs];

    if (category) {
      filtered = filtered.filter((p) => p.category === category);
    } else {
      filtered = filtered.filter((p) => p.category === 'JOB' || p.category === 'ETUDE');
    }

    if (search.trim()) {
      const q = search.toLowerCase().trim();

      filtered = filtered.filter((p) => {
        const title = (p.title || '').toLowerCase();
        const body = (p.body || '').toLowerCase();
        const content = (p.content || '').toLowerCase();

        return title.includes(q) || body.includes(q) || content.includes(q);
      });
    }

    setFilteredPubs(filtered);
  }, [pubs, category, search]);

  function handleSelectPublication(publication) {
    setSelectedPublication(publication);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleBackToList() {
    setSelectedPublication(null);
  }

  return (
    <div
      className="min-h-screen px-6 py-8 md:px-8 lg:px-10"
      style={{
        backgroundImage: "url('/background1.png')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        backgroundAttachment: 'fixed',
      }}
    >
      <div
      data-aos="fade-up"
      data-aos-duration="1200"
      data-aos-delay="300"
      data-aos-once="true" className="mx-auto max-w-4xl">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-[#1F1F28] md:text-4xl">
            Opportunités
          </h1>
          <p className="mt-2 text-sm text-[#6B7280] md:text-base">
            Découvrez les dernières opportunités d'emploi et d'études
          </p>
        </div>

        {!selectedPublication && (
          <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher par titre, contenu ou catégorie..."
              className="w-full rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] px-4 py-2 text-sm text-[#374151] outline-none transition focus:border-[#E71C24] focus:bg-white md:w-1/2"
            />

            <div className="flex items-center gap-4">
              {CATS.map((cat) => (
                <button
                  key={cat.value}
                  onClick={() => setCategory(cat.value)}
                  className={`rounded-xl border px-4 py-2 text-sm font-medium transition ${
                    category === cat.value
                      ? 'border-[#E71C24] bg-[#E71C24] text-white'
                      : 'border-[#E5E7EB] bg-white text-[#374151] hover:bg-[#F9FAFB]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {error && <Alert type="error">{error}</Alert>}

        {loading ? (
          <div className="flex justify-center py-14">
            <Spinner color="red" size="md" />
          </div>
        ) : selectedPublication ? (
          <PublicationDetail
            publication={selectedPublication}
            onBack={handleBackToList}
          />
        ) : filteredPubs.length === 0 ? (
          <EmptyState
            icon="📭"
            title="Aucune publication"
            sub="Revenez plus tard ou changez le filtre"
          />
        ) : (
          <div className="space-y-6">
            {filteredPubs.map((p) => (
              <PublicationCard
                key={p.id}
                publication={p}
                onClick={handleSelectPublication}
              />
            ))}
          </div>
        )}

        {!selectedPublication && total > limit && (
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
    </div>
  );
}