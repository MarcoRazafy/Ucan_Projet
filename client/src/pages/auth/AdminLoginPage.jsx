import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import UcanLogo from '../../components/UcanLogo';
import Alert from '../../components/Alert';
import Spinner from '../../components/Spinner';

export default function AdminLoginPage() {
  const { loginAdmin } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ admin_name: 'uadmin', password: 'ucan2026*' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(''); setLoading(true);
    const r = await loginAdmin(form.admin_name, form.password);
    if (r.ok) navigate('/admin/dashboard');
    else setError(r.data?.error || 'Identifiants incorrects');
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1C1C1C] to-gray-900 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <UcanLogo size="lg" />
          </div>
          <h1 className="text-xl font-bold text-white">Panneau Admin</h1>
          <p className="text-sm text-gray-400 mt-1">Accès réservé aux administrateurs</p>
        </div>

        <div className="bg-white rounded-xl shadow-xl p-6 border border-white/10">
          {error && <Alert type="error" onClose={() => setError('')}>{error}</Alert>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">Nom d'utilisateur</label>
              <input
                className="input-field"
                placeholder="uadmin"
                value={form.admin_name}
                onChange={e => setForm(f => ({ ...f, admin_name: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">Mot de passe</label>
              <input
                type="password"
                className="input-field"
                placeholder="••••••••"
                value={form.password}
                onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                required
              />
            </div>
            <button type="submit" className="btn-primary w-full justify-center py-2.5" disabled={loading}>
              {loading && <Spinner size="sm" />}
              Se connecter
            </button>
          </form>
        </div>

        <p className="text-center mt-4">
          <Link to="/login" className="text-xs text-gray-500 hover:text-gray-300">← Espace utilisateur</Link>
        </p>
      </div>
    </div>
  );
}
