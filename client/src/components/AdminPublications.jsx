import { useState } from 'react';
import { api } from '../api';

export default function AdminPublications({ adminToken }) {
  const [pubs, setPubs] = useState(null);
  const [form, setForm] = useState({ title: '', content: '', category: 'IMMIGRATION', is_published: true });
  const [editId, setEditId] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [result, setResult] = useState('');
  const [file, setFile] = useState(null);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  async function loadPubs() {
    try {
      const params = new URLSearchParams({ page, ...(category && { category }) });
      const data = await api.get(`/admin/publications?${params}`, 'admin');
      setPubs(data);
      setResult('');
    } catch (err) {
      setResult('ERREUR: ' + err.message);
    }
  }

  async function createPub(e) {
    e.preventDefault();
    try {
      const fd = new FormData();
      fd.append('title', form.title);
      fd.append('content', form.content);
      fd.append('category', form.category);
      fd.append('is_published', form.is_published);
      if (file) fd.append('image', file);
      const data = await api.post('/admin/publications', fd, 'admin', true);
      setResult('Créé: ' + JSON.stringify(data));
      loadPubs();
    } catch (err) {
      setResult('ERREUR: ' + err.message);
    }
  }

  async function updatePub(e) {
    e.preventDefault();
    if (!editId) return setResult('ID requis pour modifier');
    try {
      const fd = new FormData();
      if (form.title) fd.append('title', form.title);
      if (form.content) fd.append('content', form.content);
      fd.append('category', form.category);
      fd.append('is_published', form.is_published);
      if (file) fd.append('image', file);
      const data = await api.patch(`/admin/publications/${editId}`, fd, 'admin', true);
      setResult('Modifié: ' + JSON.stringify(data));
      loadPubs();
    } catch (err) {
      setResult('ERREUR: ' + err.message);
    }
  }

  async function deletePub(id) {
    try {
      await api.delete(`/admin/publications/${id}`, 'admin');
      setResult('Supprimé: ' + id);
      loadPubs();
    } catch (err) {
      setResult('ERREUR: ' + err.message);
    }
  }

  if (!adminToken) return <p><em>Connectez-vous en admin pour accéder.</em></p>;

  return (
    <div>
      <h2>Publications (Admin)</h2>
      <h3>Créer une publication</h3>
      <form onSubmit={createPub}>
        <div><label>Titre: <input value={form.title} onChange={set('title')} required /></label></div>
        <div><label>Contenu: <textarea value={form.content} onChange={set('content')} /></label></div>
        <div>
          <label>Catégorie:{' '}
            <select value={form.category} onChange={set('category')}>
              <option>IMMIGRATION</option>
              <option>JOB</option>
              <option>ETUDE</option>
            </select>
          </label>
        </div>
        <div><label>Publié: <input type="checkbox" checked={form.is_published} onChange={set('is_published')} /></label></div>
        <div><label>Image: <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} /></label></div>
        <button type="submit">POST /admin/publications</button>
      </form>

      <hr />
      <h3>Modifier une publication</h3>
      <div><label>ID à modifier: <input value={editId} onChange={(e) => setEditId(e.target.value)} /></label></div>
      <form onSubmit={updatePub}>
        <div><label>Titre: <input value={form.title} onChange={set('title')} /></label></div>
        <div><label>Contenu: <textarea value={form.content} onChange={set('content')} /></label></div>
        <div>
          <label>Catégorie:{' '}
            <select value={form.category} onChange={set('category')}>
              <option>IMMIGRATION</option>
              <option>JOB</option>
              <option>ETUDE</option>
            </select>
          </label>
        </div>
        <div><label>Publié: <input type="checkbox" checked={form.is_published} onChange={set('is_published')} /></label></div>
        <div><label>Image: <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} /></label></div>
        <button type="submit">PATCH /admin/publications/:id</button>
      </form>

      <hr />
      <div>
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">Toutes catégories</option>
          <option>IMMIGRATION</option>
          <option>JOB</option>
          <option>ETUDE</option>
        </select>{' '}
        <input type="number" value={page} min={1} onChange={(e) => setPage(e.target.value)} style={{ width: 50 }} />{' '}
        <button onClick={loadPubs}>GET /admin/publications</button>
      </div>
      {pubs && (
        <table border="1" cellPadding="4">
          <thead>
            <tr><th>ID</th><th>Titre</th><th>Catégorie</th><th>Publié</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {pubs.publications.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.title}</td>
                <td>{p.category}</td>
                <td>{p.is_published ? 'Oui' : 'Non'}</td>
                <td>
                  <button onClick={() => { setEditId(String(p.id)); setForm({ ...form, title: p.title, content: p.content || '', category: p.category, is_published: p.is_published }); }}>Éditer</button>{' '}
                  <button onClick={() => deletePub(p.id)}>Supprimer</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {result && <pre>{result}</pre>}
    </div>
  );
}
