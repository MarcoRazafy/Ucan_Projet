import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import UcanLogo from '../../components/UcanLogo';
import Alert from '../../components/Alert';
import Spinner from '../../components/Spinner';

export default function LoginPage() {
  const { loginUser } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(''); setLoading(true);
    const r = await loginUser(form.email, form.password);
    if (r.ok) navigate('/dashboard');
    else setError(r.data?.error || 'Identifiants incorrects');
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-red-50/30 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <UcanLogo size="lg" />
          </div>
          <h1 className="text-xl font-bold text-gray-900">Bienvenue !</h1>
          <p className="text-sm text-gray-500 mt-1">Connectez-vous à votre espace membre</p>
        </div>

        <div className="card p-6">
          {error && <Alert type="error" onClose={() => setError('')}>{error}</Alert>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">Email</label>
              <input
                type="email"
                className="input-field"
                placeholder="email@exemple.com"
                value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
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

          <p className="text-center text-sm text-gray-500 mt-4">
            Pas encore de compte ?{' '}
            <Link to="/register" className="text-[#C0392B] font-semibold hover:underline">S'inscrire</Link>
          </p>
        </div>

        <p className="text-center mt-4">
          <Link to="/admin/login" className="text-xs text-gray-400 hover:text-gray-600">Accès administrateur →</Link>
        </p>
      </div>
    </div>
  );
}
