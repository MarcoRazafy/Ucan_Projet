import { useState, useEffect, useCallback } from 'react';
import { adminApi } from '../../services/api';
import { fmtDate, catLabel, catBadgeClass } from '../../utils/helpers';
import Alert from '../../components/Alert';
import Spinner from '../../components/Spinner';
import EmptyState from '../../components/EmptyState';

const CATS = ['IMMIGRATION', 'JOB', 'ETUDE'];

const EMPTY_FORM = { title: '', body: '', category: 'IMMIGRATION', is_published: true, webinar_link: '', consultation_link: '' };

export default function AdminPublicationsPage() {
  const [pubs, setPubs] = useState([]);
  const [total, setTotal] = useState(0);
  const [filterCat, setFilterCat] = useState('');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: 1, limit: 20 });
    if (filterCat) params.set('category', filterCat);
    const r = await adminApi.getPublications(params);
    if (r.ok) { setPubs(r.data.publications || []); setTotal(r.data.total || 0); }
    setLoading(false);
  }, [filterCat]);

  useEffect(() => { load(); }, [load]);

  function startCreate() {
    setEditId(null); setForm(EMPTY_FORM); setFile(null); setShowForm(true); setErr(''); setMsg('');
  }

  function startEdit(p) {
    setEditId(p.id);
    setForm({ title: p.title, body: p.body || '', category: p.category, is_published: p.is_published, webinar_link: p.webinar_link || '', consultation_link: p.consultation_link || '' });
    setFile(null); setShowForm(true); setErr(''); setMsg('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true); setErr(''); setMsg('');
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => { if (v !== '') fd.append(k, String(v)); });
    if (file) fd.append('image', file);
    const r = editId
      ? await adminApi.updatePublication(editId, fd, true)
      : await adminApi.createPublication(fd, true);
    if (r.ok) { setMsg(editId ? 'Publication mise à jour' : 'Publication créée'); setShowForm(false); load(); }
    else setErr(r.data?.error || 'Erreur lors de la sauvegarde');
    setSaving(false);
  }

  async function del(id) {
    if (!confirm('Supprimer cette publication ?')) return;
    const r = await adminApi.deletePublication(id);
    if (r.ok) load();
    else setErr(r.data?.error || 'Erreur lors de la suppression');
  }

  return (
    <div>
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="page-title" style={{ color: '#fff' }}>Publications</h1>
          <p className="page-sub" style={{ color: 'rgba(255,255,255,0.5)' }}>Gérez le contenu de la plateforme</p>
        </div>
        <button className="btn-primary" onClick={showForm ? () => setShowForm(false) : startCreate}>
          {showForm ? '✕ Annuler' : '+ Nouvelle publication'}
        </button>
      </div>

      {err && <Alert type="error" onClose={() => setErr('')}>{err}</Alert>}
      {msg && <Alert type="success" onClose={() => setMsg('')}>{msg}</Alert>}

      {showForm && (
        <div className="bg-white/10 backdrop-blur-sm rounded-xl border border-white/10 p-6 mb-6">
          <h3 className="text-sm font-semibold text-white mb-5">{editId ? 'Modifier la publication' : 'Nouvelle publication'}</h3>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-xs font-medium text-white/60 mb-1.5">Titre</label>
                <input value={form.title} onChange={set('title')} required placeholder="Titre de la publication"
                  className="w-full px-3 py-2.5 rounded-lg text-sm bg-white/10 border border-white/20 text-white placeholder-white/30 focus:outline-none focus:border-white/50" />
              </div>
              <div>
                <label className="block text-xs font-medium text-white/60 mb-1.5">Catégorie</label>
                <select value={form.category} onChange={set('category')}
                  className="w-full px-3 py-2.5 rounded-lg text-sm bg-white/10 border border-white/20 text-white focus:outline-none focus:border-white/50">
                  {CATS.map(c => <option key={c} value={c} className="bg-gray-800">{catLabel(c)}</option>)}
                </select>
              </div>
            </div>
            <div className="mb-4">
              <label className="block text-xs font-medium text-white/60 mb-1.5">Contenu</label>
              <textarea value={form.body} onChange={set('body')} required placeholder="Contenu de la publication..."
                className="w-full px-3 py-2.5 rounded-lg text-sm bg-white/10 border border-white/20 text-white placeholder-white/30 focus:outline-none focus:border-white/50 resize-none"
                rows={5} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-xs font-medium text-white/60 mb-1.5">Lien webinaire</label>
                <input value={form.webinar_link} onChange={set('webinar_link')} placeholder="https://..."
                  className="w-full px-3 py-2.5 rounded-lg text-sm bg-white/10 border border-white/20 text-white placeholder-white/30 focus:outline-none focus:border-white/50" />
              </div>
              <div>
                <label className="block text-xs font-medium text-white/60 mb-1.5">Lien consultation</label>
                <input value={form.consultation_link} onChange={set('consultation_link')} placeholder="https://..."
                  className="w-full px-3 py-2.5 rounded-lg text-sm bg-white/10 border border-white/20 text-white placeholder-white/30 focus:outline-none focus:border-white/50" />
              </div>
              <div>
                <label className="block text-xs font-medium text-white/60 mb-1.5">Statut</label>
                <select value={String(form.is_published)} onChange={e => setForm(f => ({ ...f, is_published: e.target.value === 'true' }))}
                  className="w-full px-3 py-2.5 rounded-lg text-sm bg-white/10 border border-white/20 text-white focus:outline-none focus:border-white/50">
                  <option value="true" className="bg-gray-800">Publié (notifie les utilisateurs)</option>
                  <option value="false" className="bg-gray-800">Brouillon</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-white/60 mb-1.5">Image (optionnel)</label>
                <input type="file" accept="image/*" onChange={e => setFile(e.target.files[0])}
                  className="w-full text-xs text-white/60 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-white/20 file:text-white hover:file:bg-white/30" />
              </div>
            </div>
            <div className="flex gap-2">
              <button type="submit" className="btn-primary" disabled={saving}>
                {saving ? <Spinner size="sm" /> : null}
                {editId ? 'Mettre à jour' : 'Créer & Notifier'}
              </button>
              <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>Annuler</button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white/10 backdrop-blur-sm rounded-xl border border-white/10 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <div className="text-sm font-semibold text-white">Publications ({total})</div>
          <select value={filterCat} onChange={e => setFilterCat(e.target.value)}
            className="px-3 py-1.5 rounded-lg text-sm bg-white/10 border border-white/20 text-white focus:outline-none focus:border-white/40">
            <option value="" className="bg-gray-800">Toutes catégories</option>
            {CATS.map(c => <option key={c} value={c} className="bg-gray-800">{catLabel(c)}</option>)}
          </select>
        </div>

        {loading ? (
          <div className="flex justify-center py-12"><Spinner color="white" size="md" /></div>
        ) : pubs.length === 0 ? (
          <div className="py-12"><EmptyState icon="📭" title="Aucune publication" sub="Créez votre première publication" /></div>
        ) : (
          <div className="divide-y divide-white/5">
            {pubs.map(p => (
              <div key={p.id} className="flex items-start justify-between gap-4 px-5 py-4 hover:bg-white/5 transition-colors">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <span className={catBadgeClass(p.category)}>{catLabel(p.category)}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${p.is_published ? 'bg-green-500/20 text-green-300' : 'bg-gray-500/20 text-gray-400'}`}>
                      {p.is_published ? 'Publié' : 'Brouillon'}
                    </span>
                    <span className="text-xs text-white/40">{fmtDate(p.created_at)}</span>
                  </div>
                  <h4 className="text-sm font-semibold text-white mb-1">{p.title}</h4>
                  <p className="text-xs text-white/50 line-clamp-2">{(p.body || '').slice(0, 180)}</p>
                </div>
                <div className="flex gap-1.5 flex-shrink-0">
                  <button className="btn-secondary text-xs py-1 px-2.5" onClick={() => startEdit(p)}>Éditer</button>
                  <button className="btn-danger text-xs py-1 px-2.5" onClick={() => del(p.id)}>Supprimer</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
