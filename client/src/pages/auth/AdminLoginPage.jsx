import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import UcanLogo from '../../components/UcanLogo';
import Alert from '../../components/Alert';
import Spinner from '../../components/Spinner';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUser, faLock, faShield } from '@fortawesome/free-solid-svg-icons';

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
    <div className="min-h-screen bg-gradient-to-br from-[#1C1C1C] via-[#2a2a2a] to-[#3e2223] flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <UcanLogo size="lg" />
          </div>
          <div className="inline-flex items-center gap-2 bg-[#e71c24]/20 border border-[#e71c24]/30 px-3 py-1.5 rounded-full mb-3">
            <FontAwesomeIcon icon={faShield} className="text-[#e71c24] text-xs" />
            <span className="text-xs font-semibold text-[#e71c24]">Accès sécurisé</span>
          </div>
          <h1 className="text-xl font-bold text-white">Panneau Admin</h1>
          <p className="text-sm text-gray-400 mt-1">Accès réservé aux administrateurs</p>
        </div>

        <div className="bg-white rounded-xl shadow-2xl p-6 border border-white/10">
          {error && <Alert type="error" onClose={() => setError('')}>{error}</Alert>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">Nom d'utilisateur</label>
              <div className="relative">
                <FontAwesomeIcon icon={faUser} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs pointer-events-none" />
                <input
                  className="input-field pl-9"
                  placeholder="uadmin"
                  value={form.admin_name}
                  onChange={e => setForm(f => ({ ...f, admin_name: e.target.value }))}
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">Mot de passe</label>
              <div className="relative">
                <FontAwesomeIcon icon={faLock} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs pointer-events-none" />
                <input
                  type="password"
                  className="input-field pl-9"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  required
                />
              </div>
            </div>
            <button type="submit" className="btn-primary w-full justify-center py-2.5" disabled={loading}>
              {loading ? <Spinner size="sm" /> : <FontAwesomeIcon icon={faShield} />}
              Se connecter
            </button>
          </form>
        </div>

        <p className="text-center mt-4">
          <Link to="/login" className="text-xs text-gray-500 hover:text-gray-300 transition-colors">← Espace utilisateur</Link>
        </p>
      </div>
    </div>
  );
}
