import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import UcanLogo from '../../components/UcanLogo';
import { GoogleLogin } from '@react-oauth/google';
import { userApi, saveToken } from '../../services/api';
import Alert from '../../components/Alert';
import Spinner from '../../components/Spinner';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faEnvelope,
  faLock,
  faUser,
  faEarthAfrica,
  faUserPlus,
  faEye,
  faEyeSlash,
  faGlobe,
  faPlane,
  faGraduationCap,
  faBriefcase,
  faShieldHeart,
  faCheckCircle,
} from '@fortawesome/free-solid-svg-icons';

const COUNTRIES = [
  'Afghanistan',
  'Afrique du Sud',
  'Albanie',
  'Algérie',
  'Allemagne',
  'Andorre',
  'Angola',
  'Arabie saoudite',
  'Argentine',
  'Arménie',
  'Australie',
  'Autriche',
  'Azerbaïdjan',
  'Bahamas',
  'Bahreïn',
  'Bangladesh',
  'Belgique',
  'Bénin',
  'Bhoutan',
  'Biélorussie',
  'Bolivie',
  'Bosnie-Herzégovine',
  'Botswana',
  'Brésil',
  'Bulgarie',
  'Burkina Faso',
  'Burundi',
  'Cambodge',
  'Cameroun',
  'Canada',
  'Cap-Vert',
  'Chili',
  'Chine',
  'Chypre',
  'Colombie',
  'Comores',
  'Congo',
  'Corée du Nord',
  'Corée du Sud',
  'Costa Rica',
  'Côte d’Ivoire',
  'Croatie',
  'Cuba',
  'Danemark',
  'Djibouti',
  'Égypte',
  'Émirats arabes unis',
  'Équateur',
  'Érythrée',
  'Espagne',
  'Estonie',
  'Eswatini',
  'États-Unis',
  'Éthiopie',
  'Fidji',
  'Finlande',
  'France',
  'Gabon',
  'Gambie',
  'Géorgie',
  'Ghana',
  'Grèce',
  'Guinée',
  'Guinée-Bissau',
  'Guinée équatoriale',
  'Haïti',
  'Honduras',
  'Hongrie',
  'Inde',
  'Indonésie',
  'Irak',
  'Iran',
  'Irlande',
  'Islande',
  'Israël',
  'Italie',
  'Jamaïque',
  'Japon',
  'Jordanie',
  'Kazakhstan',
  'Kenya',
  'Kirghizistan',
  'Koweït',
  'Laos',
  'Lesotho',
  'Lettonie',
  'Liban',
  'Liberia',
  'Libye',
  'Liechtenstein',
  'Lituanie',
  'Luxembourg',
  'Macédoine du Nord',
  'Madagascar',
  'Malaisie',
  'Malawi',
  'Maldives',
  'Mali',
  'Malte',
  'Maroc',
  'Maurice',
  'Mauritanie',
  'Mexique',
  'Moldavie',
  'Monaco',
  'Mongolie',
  'Monténégro',
  'Mozambique',
  'Namibie',
  'Népal',
  'Nicaragua',
  'Niger',
  'Nigeria',
  'Norvège',
  'Nouvelle-Zélande',
  'Oman',
  'Ouganda',
  'Ouzbékistan',
  'Pakistan',
  'Panama',
  'Paraguay',
  'Pays-Bas',
  'Pérou',
  'Philippines',
  'Pologne',
  'Portugal',
  'Qatar',
  'République centrafricaine',
  'République démocratique du Congo',
  'République dominicaine',
  'Roumanie',
  'Royaume-Uni',
  'Russie',
  'Rwanda',
  'Sénégal',
  'Serbie',
  'Sierra Leone',
  'Singapour',
  'Slovaquie',
  'Slovénie',
  'Somalie',
  'Soudan',
  'Soudan du Sud',
  'Sri Lanka',
  'Suède',
  'Suisse',
  'Suriname',
  'Syrie',
  'Tadjikistan',
  'Tanzanie',
  'Tchad',
  'Thaïlande',
  'Togo',
  'Tunisie',
  'Turquie',
  'Ukraine',
  'Uruguay',
  'Venezuela',
  'Vietnam',
  'Yémen',
  'Zambie',
  'Zimbabwe',
];

export default function RegisterPage() {
  const { registerUser } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirm_password: '',
    country: '',
  });

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!COUNTRIES.includes(form.country)) {
      setError('Veuillez sélectionner un pays valide dans la liste.');
      return;
    }

    if (form.password !== form.confirm_password) {
      setError('Les mots de passe ne correspondent pas.');
      return;
    }

    setLoading(true);

    const payload = {
      name: form.name,
      email: form.email,
      password: form.password,
      country: form.country,
    };

    const r = await registerUser(payload);

    if (r.ok) {
      setSuccess('Compte créé ! Votre accès est activé pour 1 jour.');
      setForm({
        name: '',
        email: '',
        password: '',
        confirm_password: '',
        country: '',
      });
      setTimeout(() => navigate('/login'), 2500);
    } else {
      setError(r.data?.error || "Erreur lors de l'inscription");
    }

    setLoading(false);
  }

  async function handleGoogleRegister(credentialResponse) {
  setError('');
  setSuccess('');


  if (!credentialResponse?.credential) {
    setError('Connexion Google impossible.');
    return;
  }

  setLoading(true);

  const res = await userApi.googleAuth({
    credential: credentialResponse.credential,
  });
  
  if (res.ok) {
    saveToken('user', res.data.token);
    window.location.replace('/dashboard');
  }
  
  else {
    setError(res.data?.error || 'Création avec Google impossible.');
  }

  setLoading(false);
}





  const keyValues = [
    { icon: faGlobe, text: 'Mobilité internationale' },
    { icon: faGraduationCap, text: "Études à l'étranger" },
    { icon: faBriefcase, text: 'Opportunités pro' },
    { icon: faShieldHeart, text: 'Accompagnement fiable' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-indigo-50/30 flex relative">
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-[#e71c24]/90 to-[#b01018] text-white">
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 800 600\'%3E%3Cpath fill=\'white\' d=\'M150,200 L250,150 L350,180 L400,250 L350,320 L250,300 L180,250 Z M500,100 L600,80 L700,120 L750,200 L680,280 L580,260 L500,200 Z M300,400 L400,370 L480,420 L450,500 L350,520 L280,470 Z\' opacity=\'0.3\'/%3E%3C/svg%3E")',
            backgroundSize: 'cover',
          }}
        />

        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          <div className="my-12">
            <h2 className="text-3xl font-bold mb-6 leading-tight">
              Transformer vos rêves en projet, <br />
              et vos projets en réalité.
            </h2>

            <div className="space-y-4">
              {keyValues.map((item, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <div className="bg-white/20 rounded-full p-2">
                    <FontAwesomeIcon icon={item.icon} className="w-4 h-4" />
                  </div>
                  <span className="text-lg">{item.text}</span>
                </div>
              ))}
            </div>
          </div>

          <img
            src="/public/illustration login.png"
            alt=""
            style={{ position: 'absolute', width: '300px', bottom: '150px', right: '40px' }}
            className="animate-float"
          />

          <div className="border-t border-white/20 pt-6">
            <div className="flex items-center gap-2 text-sm text-indigo-100">
              <FontAwesomeIcon icon={faCheckCircle} />
              <span>+10 000 bénéficiaires accompagnés</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-indigo-100 mt-2">
              <FontAwesomeIcon icon={faCheckCircle} />
              <span>Partenaires académiques & professionnels certifiés</span>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 md:p-10">
        <div className="w-full max-w-md">
          <div className="flex justify-center mb-10 animate-float">
            <UcanLogo size="md" />
          </div>

          <style>{`
            @keyframes float {
              0% { transform: translateY(0px); }
              50% { transform: translateY(-8px); }
              100% { transform: translateY(0px); }
            }
            .animate-float {
              animation: float 2.5s ease-in-out infinite;
            }
          `}</style>

          <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8 border border-gray-100">
            <div className="text-center mb-6">
              <h1 className="text-2xl font-bold text-gray-900">Rejoindre UCAN</h1>
              <p className="text-gray-500 mt-1">Créez votre compte membre</p>
            </div>

            <div className="mb-5">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Créer un compte avec Google
              </label>

              <GoogleLogin
                onSuccess={handleGoogleRegister}
                onError={() => setError('Connexion Google annulée ou impossible.')}
                text="signup_with"
                shape="pill"
                width="100%"
              />

              <div className="flex items-center gap-3 my-5">
                <div className="h-px flex-1 bg-gray-200" />
                <span className="text-xs text-gray-400">ou inscription classique</span>
                <div className="h-px flex-1 bg-gray-200" />
              </div>
            </div>

            {error && <Alert type="error" onClose={() => setError('')}>{error}</Alert>}
            {success && <Alert type="success">{success}</Alert>}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nom complet</label>
                  <div className="relative">
                    <FontAwesomeIcon
                      icon={faUser}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                      type="text"
                      className="w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#e71c24]/20 focus:border-[#e71c24] transition-colors"
                      placeholder="Nom et prénom"
                      value={form.name}
                      onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-mediu  m text-gray-700 mb-1">Pays</label>
                  <div className="relative">
                    <FontAwesomeIcon
                      icon={faEarthAfrica}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                    />
                    <select
                      className="w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-[#e71c24]/20 focus:border-[#e71c24] transition-colors"
                      value={form.country}
                      onChange={(e) => setForm((f) => ({ ...f, country: e.target.value }))}
                      required
                    >
                      <option value="">Sélectionnez votre pays</option>
                      {COUNTRIES.map((country) => (
                        <option key={country} value={country}>
                          {country}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <div className="relative">
                  <FontAwesomeIcon
                    icon={faEnvelope}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    type="email"
                    className="w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#e71c24]/20 focus:border-[#e71c24] transition-colors"
                    placeholder="Tapez votre adresse email exacte"
                    value={form.email}
                    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mot de passe</label>
                <div className="relative">
                  <FontAwesomeIcon
                    icon={faLock}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="w-full pl-10 pr-10 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#e71c24]/20 focus:border-[#e71c24] transition-colors"
                    placeholder="••••••••"
                    value={form.password}
                    onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                    required
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
                    onClick={() => setShowPassword(!showPassword)}
                    tabIndex={-1}
                  >
                    <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Confirmer le mot de passe
                </label>
                <div className="relative">
                  <FontAwesomeIcon
                    icon={faLock}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    className="w-full pl-10 pr-12 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#e71c24]/20 focus:border-[#e71c24] transition-colors"
                    placeholder="Confirmer votre mot de passe"
                    value={form.confirm_password}
                    onChange={(e) => setForm((f) => ({ ...f, confirm_password: e.target.value }))}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    <FontAwesomeIcon icon={showConfirmPassword ? faEyeSlash : faEye} />
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-[#e71c24] hover:bg-[#c4181f] text-white font-semibold py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-70"
                disabled={loading}
              >
                {loading ? <Spinner size="sm" /> : <FontAwesomeIcon icon={faUserPlus} />}
                {loading ? 'Inscription en cours...' : 'Créer mon compte'}
              </button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-sm text-gray-500">
                Déjà un compte ?{' '}
                <Link to="/login" className="text-[#e71c24] font-semibold hover:underline">
                  Se connecter
                </Link>
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-3 text-xs text-gray-400">
            <span className="flex items-center gap-1">
              <FontAwesomeIcon icon={faGlobe} className="w-3" /> Données sécurisées
            </span>
            <span className="flex items-center gap-1">
              <FontAwesomeIcon icon={faShieldHeart} className="w-3" /> RGPD
            </span>
            <span className="flex items-center gap-1">
              <FontAwesomeIcon icon={faPlane} className="w-3" /> 30+ destinations
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}