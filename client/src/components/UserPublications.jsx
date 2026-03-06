import { useState } from 'react';
import { api } from '../api';

export default function UserPublications({ userToken }) {
  const [pubs, setPubs] = useState(null);
  const [single, setSingle] = useState(null);
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [pubId, setPubId] = useState('');
  const [result, setResult] = useState('');

  async function loadPubs() {
    try {
      const params = new URLSearchParams({ page, ...(category && { category }) });
      const data = await api.get(`/publications?${params}`, 'user');
      setPubs(data);
      setResult('');
    } catch (err) {
      setResult('ERREUR: ' + err.message);
    }
  }

  async function loadSingle() {
    if (!pubId) return setResult('ID requis');
    try {
      const data = await api.get(`/publications/${pubId}`, 'user');
      setSingle(data);
      setResult('');
    } catch (err) {
      setResult('ERREUR: ' + err.message);
    }
  }

  if (!userToken) return <p><em>Connectez-vous en tant qu'utilisateur pour accéder.</em></p>;

  return (
    <div>
      <h2>Publications (Utilisateur)</h2>
      <div>
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">Toutes catégories</option>
          <option>IMMIGRATION</option>
          <option>JOB</option>
          <option>ETUDE</option>
        </select>{' '}
        Page:{' '}
        <input type="number" value={page} min={1} onChange={(e) => setPage(e.target.value)} style={{ width: 50 }} />{' '}
        <button onClick={loadPubs}>GET /publications</button>
      </div>
      {pubs && (
        <div>
          <p>Total: {pubs.total}</p>
          <table border="1" cellPadding="4">
            <thead>
              <tr><th>ID</th><th>Titre</th><th>Catégorie</th><th>Date</th></tr>
            </thead>
            <tbody>
              {pubs.publications.map((p) => (
                <tr key={p.id}>
                  <td>{p.id}</td>
                  <td>{p.title}</td>
                  <td>{p.category}</td>
                  <td>{new Date(p.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <hr />
      <div>
        <label>ID publication: <input value={pubId} onChange={(e) => setPubId(e.target.value)} /></label>{' '}
        <button onClick={loadSingle}>GET /publications/:id</button>
      </div>
      {single && <pre>{JSON.stringify(single, null, 2)}</pre>}
      {result && <pre>{result}</pre>}
    </div>
  );
}
