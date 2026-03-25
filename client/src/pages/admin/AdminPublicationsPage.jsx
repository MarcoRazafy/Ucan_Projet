import { useState, useEffect, useCallback } from 'react';
import { adminApi } from '../../services/api';
import { fmtDate, catLabel } from '../../utils/helpers';
import Alert from '../../components/Alert';
import Spinner from '../../components/Spinner';
import EmptyState from '../../components/EmptyState';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faNewspaper,
  faPlus,
  faXmark,
  faPenToSquare,
  faTrash,
  faGlobe,
  faUserTie,
  faImage,
  faChevronDown,
  faCircleCheck,
  faFileLines,
  faFilter,
  faBullhorn,
  faArrowLeft,
} from '@fortawesome/free-solid-svg-icons';

const CATS = ['IMMIGRATION', 'JOB', 'ETUDE'];

const EMPTY_FORM = {
  title: '',
  content: '',
  category: 'IMMIGRATION',
  is_published: true,
  webinar_link: '',
  consultation_link: '',
};

const API_BASE_URL = 'http://localhost:3000';

function categoryBadge(category) {
  switch (category) {
    case 'IMMIGRATION':
      return 'inline-flex items-center rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700';
    case 'JOB':
      return 'inline-flex items-center rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700';
    case 'ETUDE':
      return 'inline-flex items-center rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-700';
    default:
      return 'inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700';
  }
}

function getImageUrl(imageUrl) {
  if (!imageUrl) return '';
  if (imageUrl.startsWith('http')) return imageUrl;
  return `${API_BASE_URL}${imageUrl}`;
}

export default function AdminPublicationsPage() {
  const [pubs, setPubs] = useState([]);
  const [total, setTotal] = useState(0);
  const [filterCat, setFilterCat] = useState('');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');

  const set = (key) => (e) =>
    setForm((prev) => ({
      ...prev,
      [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value,
    }));

  const load = useCallback(async () => {
    setLoading(true);
    setErr('');

    const params = new URLSearchParams({ page: 1, limit: 20 });
    if (filterCat) params.set('category', filterCat);

    const r = await adminApi.getPublications(params);

    if (r.ok) {
      setPubs(r.data.publications || []);
      setTotal(r.data.total || 0);
    } else {
      setErr(r.data?.error || 'Erreur lors du chargement des publications');
    }

    setLoading(false);
  }, [filterCat]);

  useEffect(() => {
    load();
  }, [load]);

  function resetFormState() {
    setEditId(null);
    setForm(EMPTY_FORM);
    setFile(null);
    setErr('');
  }

  function startCreate() {
    setSelected(null);
    resetFormState();
    setMsg('');
    setShowForm(true);
  }

  function startEdit(p) {
    setSelected(null);
    setEditId(p.id);
    setForm({
      title: p.title || '',
      content: p.content || '',
      category: p.category || 'IMMIGRATION',
      is_published: !!p.is_published,
      webinar_link: p.webinar_link || '',
      consultation_link: p.consultation_link || '',
    });
    setFile(null);
    setShowForm(true);
    setErr('');
    setMsg('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setErr('');
    setMsg('');

    const fd = new FormData();

    Object.entries(form).forEach(([k, v]) => {
      if (v !== '') {
        fd.append(k, String(v));
      }
    });

    if (file) {
      fd.append('image', file);
    }

    const r = editId
      ? await adminApi.updatePublication(editId, fd, true)
      : await adminApi.createPublication(fd, true);

    if (r.ok) {
      setMsg(editId ? 'Publication mise à jour avec succès' : 'Publication créée avec succès');
      setShowForm(false);
      resetFormState();
      await load();
    } else {
      setErr(r.data?.error || 'Erreur lors de la sauvegarde');
    }

    setSaving(false);
  }

  async function del(id) {
    if (!confirm('Supprimer cette publication ?')) return;

    const r = await adminApi.deletePublication(id);

    if (r.ok) {
      if (selected && selected.id === id) {
        setSelected(null);
      }
      setMsg('Publication supprimée avec succès');
      load();
    } else {
      setErr(r.data?.error || 'Erreur lors de la suppression');
    }
  }

  if (selected) {
    return (
      <div className="min-h-screen bg-[#F8F8FA] p-4 md:p-6 lg:p-8">
        <div className="mx-auto max-w-4xl space-y-5">
          {err && (
            <Alert type="error" onClose={() => setErr('')}>
              {err}
            </Alert>
          )}

          {msg && (
            <Alert type="success" onClose={() => setMsg('')}>
              {msg}
            </Alert>
          )}

          <button
            onClick={() => setSelected(null)}
            className="inline-flex items-center gap-2 rounded-2xl border border-[#E5E7EB] bg-white px-4 py-2.5 text-sm font-medium text-[#374151] transition hover:bg-[#F9FAFB]"
          >
            <FontAwesomeIcon icon={faArrowLeft} />
            Retour
          </button>

          <div className="rounded-3xl border border-[#ECECF1] bg-white p-6 shadow-sm md:p-8">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className={categoryBadge(selected.category)}>
                {catLabel(selected.category)}
              </span>

              <span
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                  selected.is_published
                    ? 'bg-green-100 text-green-700'
                    : 'bg-gray-100 text-gray-600'
                }`}
              >
                {selected.is_published && (
                  <FontAwesomeIcon icon={faCircleCheck} className="text-[10px]" />
                )}
                {selected.is_published ? 'Publié' : 'Brouillon'}
              </span>

              <span className="text-xs text-[#6B7280]">
                {fmtDate(selected.created_at)}
              </span>
            </div>

            <h1 className="mb-5 text-2xl font-bold text-[#1F1F28] md:text-3xl">
              {selected.title}
            </h1>

            {selected.image_url && (
              <img
                src={getImageUrl(selected.image_url)}
                alt={selected.title}
                className="mb-5 w-full rounded-2xl border border-[#ECECF1] object-cover"
              />
            )}

            <p className="whitespace-pre-wrap text-sm leading-7 text-[#4B5563]">
              {selected.content || ''}
            </p>

            <div className="mt-6 flex flex-wrap gap-3 border-t border-[#F1F1F4] pt-5">
              {selected.webinar_link && (
                <a
                  href={selected.webinar_link}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  <FontAwesomeIcon icon={faGlobe} />
                  Rejoindre le webinaire
                </a>
              )}

              {selected.consultation_link && (
                <a
                  href={selected.consultation_link}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-2xl bg-green-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700"
                >
                  <FontAwesomeIcon icon={faUserTie} />
                  Prendre rendez-vous
                </a>
              )}

              <button
                onClick={() => startEdit(selected)}
                className="inline-flex items-center gap-2 rounded-2xl border border-[#E5E7EB] bg-white px-4 py-2.5 text-sm font-semibold text-[#374151] transition hover:bg-[#F9FAFB]"
              >
                <FontAwesomeIcon icon={faPenToSquare} />
                Modifier
              </button>

              <button
                onClick={() => del(selected.id)}
                className="inline-flex items-center gap-2 rounded-2xl bg-[#E71C24] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#BF1F25]"
              >
                <FontAwesomeIcon icon={faTrash} />
                Supprimer
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F8FA] p-4 md:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="rounded-3xl border border-[#ECECF1] bg-white px-6 py-6 shadow-sm md:px-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-[#1F1F28] md:text-3xl">
                Gestion des publications
              </h1>
              <p className="mt-2 text-sm text-[#6B7280] md:text-base">
                Créez, modifiez et organisez les contenus visibles sur la plateforme UCAN.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50">
                <FontAwesomeIcon icon={faNewspaper} className="text-xl text-[#E71C24]" />
              </div>

              <button
                className="inline-flex items-center gap-2 rounded-2xl bg-[#E71C24] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#BF1F25]"
                onClick={showForm ? () => setShowForm(false) : startCreate}
              >
                <FontAwesomeIcon icon={showForm ? faXmark : faPlus} />
                {showForm ? 'Annuler' : 'Nouvelle publication'}
              </button>
            </div>
          </div>
        </div>

        {err && (
          <Alert type="error" onClose={() => setErr('')}>
            {err}
          </Alert>
        )}

        {msg && (
          <Alert type="success" onClose={() => setMsg('')}>
            {msg}
          </Alert>
        )}

        {showForm && (
          <div className="rounded-3xl border border-[#ECECF1] bg-white p-6 shadow-sm md:p-8">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50">
                <FontAwesomeIcon
                  icon={editId ? faPenToSquare : faBullhorn}
                  className="text-[#E71C24]"
                />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-[#1F1F28]">
                  {editId ? 'Modifier la publication' : 'Créer une nouvelle publication'}
                </h3>
                <p className="text-sm text-[#6B7280]">
                  Remplissez les informations principales de la publication.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-[#374151]">
                    Titre
                  </label>
                  <input
                    value={form.title}
                    onChange={set('title')}
                    required
                    placeholder="Titre de la publication"
                    className="w-full rounded-2xl border border-[#E5E7EB] bg-white px-4 py-3 text-sm text-[#1F1F28] outline-none transition focus:border-[#E71C24]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-[#374151]">
                    Catégorie
                  </label>
                  <div className="relative">
                    <select
                      value={form.category}
                      onChange={set('category')}
                      className="w-full appearance-none rounded-2xl border border-[#E5E7EB] bg-white px-4 py-3 pr-10 text-sm text-[#1F1F28] outline-none transition focus:border-[#E71C24]"
                    >
                      {CATS.map((c) => (
                        <option key={c} value={c}>
                          {catLabel(c)}
                        </option>
                      ))}
                    </select>
                    <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-[#9CA3AF]">
                      <FontAwesomeIcon icon={faChevronDown} className="text-xs" />
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[#374151]">
                  Contenu
                </label>
                <textarea
                  value={form.content}
                  onChange={set('content')}
                  required
                  placeholder="Contenu de la publication..."
                  rows={6}
                  className="w-full resize-none rounded-2xl border border-[#E5E7EB] bg-white px-4 py-3 text-sm text-[#1F1F28] outline-none transition focus:border-[#E71C24]"
                />
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-[#374151]">
                    Lien webinaire
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-[#9CA3AF]">
                      <FontAwesomeIcon icon={faGlobe} />
                    </span>
                    <input
                      value={form.webinar_link}
                      onChange={set('webinar_link')}
                      placeholder="https://..."
                      className="w-full rounded-2xl border border-[#E5E7EB] bg-white py-3 pl-11 pr-4 text-sm text-[#1F1F28] outline-none transition focus:border-[#E71C24]"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-[#374151]">
                    Lien consultation
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-[#9CA3AF]">
                      <FontAwesomeIcon icon={faUserTie} />
                    </span>
                    <input
                      value={form.consultation_link}
                      onChange={set('consultation_link')}
                      placeholder="https://..."
                      className="w-full rounded-2xl border border-[#E5E7EB] bg-white py-3 pl-11 pr-4 text-sm text-[#1F1F28] outline-none transition focus:border-[#E71C24]"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-[#374151]">
                    Statut
                  </label>
                  <div className="relative">
                    <select
                      value={String(form.is_published)}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          is_published: e.target.value === 'true',
                        }))
                      }
                      className="w-full appearance-none rounded-2xl border border-[#E5E7EB] bg-white px-4 py-3 pr-10 text-sm text-[#1F1F28] outline-none transition focus:border-[#E71C24]"
                    >
                      <option value="true">Publié</option>
                      <option value="false">Brouillon</option>
                    </select>
                    <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-[#9CA3AF]">
                      <FontAwesomeIcon icon={faChevronDown} className="text-xs" />
                    </span>
                  </div>

                  <p className="mt-2 text-xs text-[#6B7280]">
                    Une publication publiée peut être visible immédiatement aux utilisateurs.
                  </p>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-[#374151]">
                    Image
                  </label>
                  <div className="rounded-2xl border border-dashed border-[#D1D5DB] bg-[#FCFCFD] px-4 py-4">
                    <div className="mb-2 flex items-center gap-2 text-sm font-medium text-[#374151]">
                      <FontAwesomeIcon icon={faImage} className="text-[#E71C24]" />
                      Ajouter une image
                    </div>

                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setFile(e.target.files?.[0] || null)}
                      className="w-full text-sm text-[#6B7280] file:mr-4 file:rounded-xl file:border-0 file:bg-red-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-[#E71C24] hover:file:bg-red-100"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-2xl bg-[#E71C24] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#BF1F25] disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {saving && <Spinner size="sm" />}
                  {editId ? 'Mettre à jour' : 'Créer la publication'}
                </button>

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-2xl border border-[#E5E7EB] bg-white px-5 py-3 text-sm font-semibold text-[#374151] transition hover:bg-[#F9FAFB]"
                >
                  Annuler
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="overflow-hidden rounded-3xl border border-[#ECECF1] bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-[#ECECF1] px-5 py-5 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-[#1F1F28]">
                Liste des publications
              </h2>
              <p className="text-sm text-[#6B7280]">
                {total} publication(s) enregistrée(s)
              </p>
            </div>

            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-[#9CA3AF]">
                <FontAwesomeIcon icon={faFilter} />
              </span>

              <select
                value={filterCat}
                onChange={(e) => setFilterCat(e.target.value)}
                className="appearance-none rounded-2xl border border-[#E5E7EB] bg-white py-2.5 pl-10 pr-10 text-sm text-[#1F1F28] outline-none transition focus:border-[#E71C24]"
              >
                <option value="">Toutes catégories</option>
                {CATS.map((c) => (
                  <option key={c} value={c}>
                    {catLabel(c)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-16">
              <Spinner color="black" size="md" />
            </div>
          ) : pubs.length === 0 ? (
            <div className="py-16">
              <EmptyState
                icon="📰"
                title="Aucune publication"
                sub="Créez votre première publication pour alimenter la plateforme"
              />
            </div>
          ) : (
            <div className="divide-y divide-[#F1F1F4]">
              {pubs.map((p) => (
                <div
                  key={p.id}
                  className="flex cursor-pointer flex-col gap-4 px-5 py-5 transition hover:bg-[#FAFAFB] md:flex-row md:items-start md:justify-between"
                  onClick={() => setSelected(p)}
                >
                  <div className="flex min-w-0 flex-1 gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-red-50">
                      <FontAwesomeIcon icon={faFileLines} className="text-[#E71C24]" />
                    </div>

                    <div className="min-w-0">
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <span className={categoryBadge(p.category)}>
                          {catLabel(p.category)}
                        </span>

                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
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

                        <span className="text-xs text-[#6B7280]">
                          {fmtDate(p.created_at)}
                        </span>
                      </div>

                      <h4 className="mb-1 text-base font-semibold text-[#1F1F28]">
                        {p.title}
                      </h4>

                      <p className="max-w-3xl text-sm leading-6 text-[#6B7280]">
                        {(p.content || '').slice(0, 220)}
                        {(p.content || '').length > 220 ? '...' : ''}
                      </p>
                      <a
                        href={p.consultation_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="text-blue-500 hover:text-blue-700"
                      >
                        {p.consultation_link}
                      </a>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap gap-2">
                    <button
                      className="inline-flex items-center gap-2 rounded-xl border border-[#E5E7EB] bg-white px-4 py-2 text-sm font-medium text-[#374151] transition hover:bg-[#F9FAFB]"
                      onClick={(e) => {
                        e.stopPropagation();
                        startEdit(p);
                      }}
                    >
                      <FontAwesomeIcon icon={faPenToSquare} />
                      Éditer
                    </button>

                    <button
                      className="inline-flex items-center gap-2 rounded-xl bg-[#E71C24] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#BF1F25]"
                      onClick={(e) => {
                        e.stopPropagation();
                        del(p.id);
                      }}
                    >
                      <FontAwesomeIcon icon={faTrash} />
                      Supprimer
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}