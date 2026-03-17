import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { userApi } from '../../services/api';
import { statusBadgeClass, statusLabel } from '../../utils/helpers';
import Alert from '../../components/Alert';
import Avatar from '../../components/Avatar';

export default function AccountPage() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', country: user?.country || '' });
  const [pwForm, setPwForm] = useState({ current_password: '', new_password: '', confirm_password: '' });
  const [loading, setLoading] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [pwMsg, setPwMsg] = useState('');
  const [pwErr, setPwErr] = useState('');

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const setPw = (k) => (e) => setPwForm((f) => ({ ...f, [k]: e.target.value }));

  async function saveProfile(e) {
    e.preventDefault();
    setLoading(true);
    setMsg('');
    setErr('');
    const r = await userApi.updateAccount({ name: form.name, country: form.country });
    if (r.ok) {
      setUser((prev) => ({ ...prev, ...r.data.user }));
      setMsg('Profil mis à jour avec succès');
    } else setErr(r.data?.error || 'Erreur lors de la mise à jour');
    setLoading(false);
  }

  async function changePassword(e) {
    e.preventDefault();
    if (pwForm.new_password !== pwForm.confirm_password) {
      setPwErr('Les mots de passe ne correspondent pas');
      return;
    }
    setPwLoading(true);
    setPwMsg('');
    setPwErr('');
    const r = await userApi.updateAccount({
      current_password: pwForm.current_password,
      new_password: pwForm.new_password,
    });
    if (r.ok) {
      setPwMsg('Mot de passe modifié avec succès');
      setPwForm({ current_password: '', new_password: '', confirm_password: '' });
    } else setPwErr(r.data?.error || 'Erreur lors du changement de mot de passe');
    setPwLoading(false);
  }

  return (
    <div
      className="min-h-screen px-6 py-8 md:px-8 lg:px-10"
      style={{
        backgroundImage: "url('/public/background1.png')", // Chemin de l'image d'arrière-plan
        backgroundSize: 'cover', // L'image couvre tout l'écran
        backgroundPosition: 'center', // Centrer l'image
        backgroundRepeat: 'no-repeat', // Empêcher la répétition de l'image
        backgroundAttachment: 'fixed', // Rendre l'arrière-plan fixe
      }}
    >
      <div
      data-aos="fade-up"
      data-aos-duration="1200"
      data-aos-delay="300"
      data-aos-once="true" className="max-w-2xl mx-auto">
        <div className="page-header">
          <h1 className="page-title">Mon Compte</h1>
          <p className="page-sub">Gérez vos informations personnelles</p>
        </div>

        <div className="card p-6 mb-5">
          <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100">
            <Avatar name={user?.name} size="lg" />
            <div>
              <div className="font-bold text-gray-900 text-lg">{user?.name}</div>
              <div className="text-sm text-gray-500">{user?.email}</div>
              <span className={`mt-1 inline-block ${statusBadgeClass(user?.status)}`}>
                {statusLabel(user?.status)}
              </span>
            </div>
          </div>

          {msg && <Alert type="success" onClose={() => setMsg('')}>{msg}</Alert>}
          {err && <Alert type="error" onClose={() => setErr('')}>{err}</Alert>}

          <form onSubmit={saveProfile}>
            <h3 className="text-sm font-semibold text-gray-700 mb-4">Informations personnelles</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Nom complet</label>
                <input value={form.name} onChange={set('name')} className="input-field" required />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Pays</label>
                <input
                  value={form.country}
                  onChange={set('country')}
                  className="input-field"
                  placeholder="Ex: Madagascar"
                />
              </div>
            </div>
            <div className="mb-4">
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Email</label>
              <input
                value={user?.email || ''}
                className="input-field bg-gray-50 text-gray-400 cursor-not-allowed"
                readOnly
              />
            </div>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Enregistrement...' : 'Enregistrer les modifications'}
            </button>
          </form>
        </div>

        <div className="card p-6">
          {pwMsg && <Alert type="success" onClose={() => setPwMsg('')}>{pwMsg}</Alert>}
          {pwErr && <Alert type="error" onClose={() => setPwErr('')}>{pwErr}</Alert>}

          <form onSubmit={changePassword}>
            <h3 className="text-sm font-semibold text-gray-700 mb-4">Changer le mot de passe</h3>
            <div className="space-y-4 mb-5">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Mot de passe actuel</label>
                <input
                  type="password"
                  value={pwForm.current_password}
                  onChange={setPw('current_password')}
                  className="input-field"
                  required
                  placeholder="••••••••"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Nouveau mot de passe</label>
                <input
                  type="password"
                  value={pwForm.new_password}
                  onChange={setPw('new_password')}
                  className="input-field"
                  required
                  placeholder="••••••••"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Confirmer le nouveau mot de passe</label>
                <input
                  type="password"
                  value={pwForm.confirm_password}
                  onChange={setPw('confirm_password')}
                  className="input-field"
                  required
                  placeholder="••••••••"
                />
              </div>
            </div>
            <button type="submit" className="btn-outline-primary" disabled={pwLoading}>
              {pwLoading ? 'Modification...' : 'Changer le mot de passe'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
