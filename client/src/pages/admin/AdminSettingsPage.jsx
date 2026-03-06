import { useState, useEffect } from 'react';
import { adminApi } from '../../services/api';
import Alert from '../../components/Alert';
import Spinner from '../../components/Spinner';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faGear,
  faGlobe,
  faUserTie,
  faPhone,
  faMessage,
  faFloppyDisk,
  faLink,
} from '@fortawesome/free-solid-svg-icons';

export default function AdminSettingsPage() {
  const [form, setForm] = useState({
    site_name: '',
    consultation_link: '',
    whatsapp_link: '',
    welcome_message: '',
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    adminApi.getSettings().then((r) => {
      if (r.ok && r.data.settings) {
        setForm((prev) => ({ ...prev, ...r.data.settings }));
      }
      setLoading(false);
    });
  }, []);

  const set = (k) => (e) =>
    setForm((f) => ({
      ...f,
      [k]: e.target.value,
    }));

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    setErr('');

    const r = await adminApi.updateSettings(form);

    if (r.ok) setMsg('Paramètres enregistrés avec succès');
    else setErr(r.data?.error || 'Erreur lors de la sauvegarde');

    setSaving(false);
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spinner color="black" size="md" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F8FA] p-4 md:p-6 lg:p-8">
      <div className="mx-auto max-w-4xl space-y-8">
        {/* Header */}
        <div className="rounded-3xl border border-[#ECECF1] bg-white px-6 py-6 shadow-sm md:px-8">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-[#1F1F28]">
                Paramètres de la plateforme
              </h1>
              <p className="mt-2 text-sm md:text-base text-[#6B7280]">
                Configurez les informations générales visibles dans l’environnement UCAN.
              </p>
            </div>

            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50">
              <FontAwesomeIcon icon={faGear} className="text-xl text-[#E71C24]" />
            </div>
          </div>
        </div>

        {msg && (
          <Alert type="success" onClose={() => setMsg('')}>
            {msg}
          </Alert>
        )}

        {err && (
          <Alert type="error" onClose={() => setErr('')}>
            {err}
          </Alert>
        )}

        {/* Form */}
        <div className="rounded-3xl border border-[#ECECF1] bg-white p-6 shadow-sm md:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50">
              <FontAwesomeIcon icon={faGear} className="text-[#E71C24]" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-[#1F1F28]">
                Configuration générale
              </h2>
              <p className="text-sm text-[#6B7280]">
                Mettez à jour les liens et les textes utilisés dans la plateforme.
              </p>
            </div>
          </div>

          <form onSubmit={save} className="space-y-5">
            {/* Nom du site */}
            <div>
              <label className="mb-2 block text-sm font-medium text-[#374151]">
                Nom du site
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-[#9CA3AF]">
                  <FontAwesomeIcon icon={faGlobe} />
                </span>
                <input
                  value={form.site_name}
                  onChange={set('site_name')}
                  placeholder="UCAN"
                  className="w-full rounded-2xl border border-[#E5E7EB] bg-white py-3 pl-11 pr-4 text-sm text-[#1F1F28] outline-none transition focus:border-[#E71C24]"
                />
              </div>
            </div>

            {/* Lien consultation */}
            <div>
              <label className="mb-2 block text-sm font-medium text-[#374151]">
                Lien de consultation
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-[#9CA3AF]">
                  <FontAwesomeIcon icon={faUserTie} />
                </span>
                <input
                  value={form.consultation_link}
                  onChange={set('consultation_link')}
                  placeholder="https://calendly.com/..."
                  className="w-full rounded-2xl border border-[#E5E7EB] bg-white py-3 pl-11 pr-4 text-sm text-[#1F1F28] outline-none transition focus:border-[#E71C24]"
                />
              </div>
              <p className="mt-2 text-xs text-[#6B7280]">
                Ce lien peut être affiché dans le dashboard utilisateur.
              </p>
            </div>

            {/* Lien WhatsApp */}
            <div>
              <label className="mb-2 block text-sm font-medium text-[#374151]">
                Lien WhatsApp
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-[#9CA3AF]">
                  <FontAwesomeIcon icon={faPhone} />
                </span>
                <input
                  value={form.whatsapp_link}
                  onChange={set('whatsapp_link')}
                  placeholder="https://wa.me/..."
                  className="w-full rounded-2xl border border-[#E5E7EB] bg-white py-3 pl-11 pr-4 text-sm text-[#1F1F28] outline-none transition focus:border-[#E71C24]"
                />
              </div>
            </div>

            {/* Message bienvenue */}
            <div>
              <label className="mb-2 block text-sm font-medium text-[#374151]">
                Message de bienvenue
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-4 top-4 text-[#9CA3AF]">
                  <FontAwesomeIcon icon={faMessage} />
                </span>
                <textarea
                  value={form.welcome_message}
                  onChange={set('welcome_message')}
                  placeholder="Bienvenue sur UCAN..."
                  rows={5}
                  className="w-full resize-none rounded-2xl border border-[#E5E7EB] bg-white py-3 pl-11 pr-4 text-sm text-[#1F1F28] outline-none transition focus:border-[#E71C24]"
                />
              </div>
            </div>

            {/* Bloc info */}
            <div className="rounded-2xl border border-[#F3F4F6] bg-[#FCFCFD] p-4">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-xl bg-red-50">
                  <FontAwesomeIcon icon={faLink} className="text-[#E71C24]" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#1F1F28]">
                    Recommandation
                  </h3>
                  <p className="mt-1 text-sm text-[#6B7280]">
                    Utilise des liens complets commençant par <span className="font-medium">https://</span>
                    pour éviter les erreurs côté front-end.
                  </p>
                </div>
              </div>
            </div>

            {/* Bouton */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-2xl bg-[#E71C24] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#BF1F25] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {saving ? <Spinner size="sm" /> : <FontAwesomeIcon icon={faFloppyDisk} />}
                {saving ? 'Enregistrement...' : 'Enregistrer les paramètres'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}