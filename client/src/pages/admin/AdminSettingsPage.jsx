import { useState, useEffect } from 'react';
import { adminApi } from '../../services/api';
import Alert from '../../components/Alert';
import Spinner from '../../components/Spinner';

export default function AdminSettingsPage() {
  const [form, setForm] = useState({ site_name: '', consultation_link: '', whatsapp_link: '', welcome_message: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    adminApi.getSettings().then(r => {
      if (r.ok && r.data.settings) setForm(prev => ({ ...prev, ...r.data.settings }));
      setLoading(false);
    });
  }, []);

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  async function save(e) {
    e.preventDefault();
    setSaving(true); setMsg(''); setErr('');
    const r = await adminApi.updateSettings(form);
    if (r.ok) setMsg('Paramètres enregistrés avec succès');
    else setErr(r.data?.error || 'Erreur lors de la sauvegarde');
    setSaving(false);
  }

  if (loading) {
    return <div className="flex justify-center py-20"><Spinner color="white" size="md" /></div>;
  }

  return (
    <div className="max-w-2xl">
      <div className="page-header">
        <h1 className="page-title" style={{ color: '#fff' }}>Paramètres</h1>
        <p className="page-sub" style={{ color: 'rgba(255,255,255,0.5)' }}>Configuration générale de la plateforme</p>
      </div>

      {msg && <Alert type="success" onClose={() => setMsg('')}>{msg}</Alert>}
      {err && <Alert type="error" onClose={() => setErr('')}>{err}</Alert>}

      <div className="bg-white/10 backdrop-blur-sm rounded-xl border border-white/10 p-6">
        <form onSubmit={save} className="space-y-5">
          <div>
            <label className="block text-xs font-medium text-white/60 mb-1.5">Nom du site</label>
            <input value={form.site_name} onChange={set('site_name')} placeholder="UCAN"
              className="w-full px-3 py-2.5 rounded-lg text-sm bg-white/10 border border-white/20 text-white placeholder-white/30 focus:outline-none focus:border-white/50" />
          </div>
          <div>
            <label className="block text-xs font-medium text-white/60 mb-1.5">Lien de consultation</label>
            <input value={form.consultation_link} onChange={set('consultation_link')} placeholder="https://calendly.com/..."
              className="w-full px-3 py-2.5 rounded-lg text-sm bg-white/10 border border-white/20 text-white placeholder-white/30 focus:outline-none focus:border-white/50" />
            <p className="text-xs text-white/30 mt-1">Affiché sur le tableau de bord utilisateur</p>
          </div>
          <div>
            <label className="block text-xs font-medium text-white/60 mb-1.5">Lien WhatsApp</label>
            <input value={form.whatsapp_link} onChange={set('whatsapp_link')} placeholder="https://wa.me/..."
              className="w-full px-3 py-2.5 rounded-lg text-sm bg-white/10 border border-white/20 text-white placeholder-white/30 focus:outline-none focus:border-white/50" />
          </div>
          <div>
            <label className="block text-xs font-medium text-white/60 mb-1.5">Message de bienvenue</label>
            <textarea value={form.welcome_message} onChange={set('welcome_message')} placeholder="Bienvenue sur UCAN..."
              className="w-full px-3 py-2.5 rounded-lg text-sm bg-white/10 border border-white/20 text-white placeholder-white/30 focus:outline-none focus:border-white/50 resize-none"
              rows={4} />
          </div>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? <Spinner size="sm" /> : null}
            {saving ? 'Enregistrement...' : 'Enregistrer les paramètres'}
          </button>
        </form>
      </div>
    </div>
  );
}
