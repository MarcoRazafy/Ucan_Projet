import { useState, useEffect, useCallback } from 'react';
import { api } from '../api';

const CATS = ['IMMIGRATION', 'JOB', 'ETUDE'];
const CAT_LABELS = { IMMIGRATION: 'Immigration', JOB: 'Emploi', ETUDE: 'Études' };
const CAT_BADGES = { IMMIGRATION: 'badge-immigration', JOB: 'badge-job', ETUDE: 'badge-etude' };

export default function AdminPublications({ adminToken, onResponse }) {
  const [pubs, setPubs] = useState([]);
  const [form, setForm] = useState({ title: '', body: '', category: 'IMMIGRATION', is_published: true, webinar_link: '', consultation_link: '' });
  const [editId, setEditId] = useState(null);
  const [filterCat, setFilterCat] = useState('');
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const load = useCallback(async () => {
    const params = new URLSearchParams({ page: 1, limit: 20 });
    if (filterCat) params.set('category', filterCat);
    const r = await api.get(`/admin/publications?${params}`, 'admin');
    onResponse({ ...r, method: 'GET', path: `/api/admin/publications?${params}` });
    if (r.ok) setPubs(r.data.publications || []);
  }, [filterCat, onResponse]);

  useEffect(() => { if (adminToken) load(); }, [adminToken, load]);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => { if (v !== '') fd.append(k, String(v)); });
    if (file) fd.append('image', file);
    let r;
    if (editId) {
      r = await api.patch(`/admin/publications/${editId}`, fd, 'admin', true);
      onResponse({ ...r, method: 'PATCH', path: `/api/admin/publications/${editId}` });
    } else {
      r = await api.post('/admin/publications', fd, 'admin', true);
      onResponse({ ...r, method: 'POST', path: '/api/admin/publications' });
    }
    if (r.ok) { resetForm(); load(); setShowForm(false); }
    setLoading(false);
  }

  function resetForm() {
    setForm({ title: '', body: '', category: 'IMMIGRATION', is_published: true, webinar_link: '', consultation_link: '' });
    setEditId(null); setFile(null);
  }

  function startEdit(p) {
    setEditId(p.id);
    setForm({ title: p.title, body: p.body || '', category: p.category, is_published: p.is_published, webinar_link: p.webinar_link || '', consultation_link: p.consultation_link || '' });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function del(id) {
    if (!confirm('Supprimer cette publication ?')) return;
    const r = await api.delete(`/admin/publications/${id}`, 'admin');
    onResponse({ ...r, method: 'DELETE', path: `/api/admin/publications/${id}` });
    load();
  }

  if (!adminToken) return <div className="alert alert-warn">Connectez-vous en tant qu'admin pour gérer les publications.</div>;

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <div className="page-title">Publications</div>
          <div className="page-subtitle">Gérez le contenu publié sur la plateforme</div>
        </div>
        <button className="btn btn-primary" onClick={() => { resetForm(); setShowForm(!showForm); }}>
          {showForm ? '✕ Annuler' : '+ Nouvelle publication'}
        </button>
      </div>

      {showForm && (
        <div className="panel">
          <div className="panel-title">
            {editId ? 'Modifier la publication' : 'Nouvelle publication'}
          </div>
          <form onSubmit={handleSubmit}>
            <div className="form-grid col2">
              <div className="field">
                <label>Titre</label>
                <input value={form.title} onChange={set('title')} required placeholder="Titre de la publication" />
              </div>
              <div className="field">
                <label>Catégorie</label>
                <select value={form.category} onChange={set('category')}>
                  {CATS.map((c) => <option key={c} value={c}>{CAT_LABELS[c]}</option>)}
                </select>
              </div>
            </div>
            <div className="form-grid col1">
              <div className="field">
                <label>Contenu</label>
                <textarea value={form.body} onChange={set('body')} required placeholder="Contenu de la publication..." style={{ minHeight: 120 }} />
              </div>
            </div>
            <div className="form-grid col2">
              <div className="field">
                <label>Lien webinaire</label>
                <input value={form.webinar_link} onChange={set('webinar_link')} placeholder="https://..." />
              </div>
              <div className="field">
                <label>Lien consultation</label>
                <input value={form.consultation_link} onChange={set('consultation_link')} placeholder="https://..." />
              </div>
              <div className="field">
                <label>Statut</label>
                <select value={String(form.is_published)} onChange={(e) => setForm((f) => ({ ...f, is_published: e.target.value === 'true' }))}>
                  <option value="true">Publié (notifie les utilisateurs)</option>
                  <option value="false">Brouillon</option>
                </select>
              </div>
              <div className="field">
                <label>Image (optionnel)</label>
                <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} />
              </div>
            </div>
            <div className="btn-group">
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading && <span className="spinner" />}
                {editId ? 'Mettre à jour' : 'Créer & Notifier'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => { resetForm(); setShowForm(false); }}>
                Annuler
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="data-table-wrap">
        <div className="data-table-header">
          <div className="data-table-title">Toutes les publications ({pubs.length})</div>
          <div className="filter-row" style={{ margin: 0 }}>
            <select value={filterCat} onChange={(e) => setFilterCat(e.target.value)}>
              <option value="">Toutes catégories</option>
              {CATS.map((c) => <option key={c} value={c}>{CAT_LABELS[c]}</option>)}
            </select>
            <button className="btn btn-secondary btn-sm" onClick={load}>Rafraîchir</button>
          </div>
        </div>
        {pubs.length === 0
          ? (
            <div className="empty-state">
              <div className="empty-state-icon">📭</div>
              <div className="empty-state-text">Aucune publication</div>
            </div>
          )
          : pubs.map((p) => (
            <div key={p.id} className="pub-card" style={{ borderRadius: 0, borderLeft: 'none', borderRight: 'none', borderTop: 'none' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                    <span className={`badge ${CAT_BADGES[p.category] || 'badge-cat'}`}>{CAT_LABELS[p.category] || p.category}</span>
                    <span className={`badge ${p.is_published ? 'badge-active' : 'badge-deleted'}`}>
                      {p.is_published ? 'Publié' : 'Brouillon'}
                    </span>
                    <span style={{ fontSize: 11, color: 'var(--gray-500)' }}>
                      {new Date(p.created_at).toLocaleDateString('fr-FR')}
                    </span>
                  </div>
                  <div className="pub-card-title">{p.title}</div>
                  <div className="pub-body">{p.body?.slice(0, 200)}{p.body?.length > 200 ? '…' : ''}</div>
                </div>
                <div className="inline-act" style={{ flexShrink: 0 }}>
                  <button className="btn btn-secondary btn-sm" onClick={() => startEdit(p)}>Éditer</button>
                  <button className="btn btn-danger btn-sm" onClick={() => del(p.id)}>Supprimer</button>
                </div>
              </div>
            </div>
          ))
        }
      </div>
    </div>
  );
}
