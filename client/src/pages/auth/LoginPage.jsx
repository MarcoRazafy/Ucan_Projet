import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import UcanLogo from '../../components/UcanLogo';
import { GoogleLogin } from '@react-oauth/google';
import { userApi, saveToken } from '../../services/api';
import Alert from '../../components/Alert';
import Spinner from '../../components/Spinner';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faWhatsapp, faFacebookF } from "@fortawesome/free-brands-svg-icons";
import {
  faEnvelope,
  faLock,
  faRightToBracket,
  faGlobe,
  faPlane,
  faGraduationCap,
  faBriefcase,
  faShieldHeart,
  faEye,
  faEyeSlash,
  faCheckCircle
} from '@fortawesome/free-solid-svg-icons';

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

  async function handleGoogleLogin(credentialResponse) {
    setError('');

    if (!credentialResponse?.credential) {
      setError('Connexion Google impossible.');
      return;
    }

    setLoading(true);

    try {
      const res = await userApi.googleAuth({
        credential: credentialResponse.credential,
      });

      if (res.ok) {
        saveToken('user', res.data.token);
        window.location.replace('/dashboard');
      }

      else {
        setError(res.data?.error || 'Connexion Google impossible.');
      }
    } catch (err) {
      setError('Erreur réseau ou serveur.');
    } finally {
      setLoading(false);
    }
  }


  // Valeurs clés pour l'accompagnement
  const keyValues = [
    { icon: faGlobe, text: 'Mobilité internationale' },
    { icon: faGraduationCap, text: 'Études à l\'étranger' },
    { icon: faBriefcase, text: 'Opportunités pro' },
    { icon: faShieldHeart, text: 'Accompagnement fiable' }
  ];
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-indigo-50/30 flex flex-col lg:flex-row">
      {/* SECTION GAUCHE - Message & valeurs */}
      <div className="w-full lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-[#e71c24]/90 to-[#b01018] text-white min-h-[420px] lg:min-h-screen">
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 800 600\'%3E%3Cpath fill=\'white\' d=\'M150,200 L250,150 L350,180 L400,250 L350,320 L250,300 L180,250 Z M500,100 L600,80 L700,120 L750,200 L680,280 L580,260 L500,200 Z M300,400 L400,370 L480,420 L450,500 L350,520 L280,470 Z\' opacity=\'0.3\'/%3E%3C/svg%3E")',
            backgroundSize: 'cover',
          }}
        />

        <img
          src="/illustration login.png"
          alt=""
          className="absolute z-0 w-[220px] md:w-[280px] lg:w-[300px] bottom-6 lg:bottom-[150px] right-4 md:right-8 lg:right-10 animate-float"
        />

        <div className="relative z-10 flex flex-col justify-between p-6 md:p-10 lg:p-12 w-full h-full min-h-[420px] lg:min-h-screen">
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

      {/* SECTION DROITE - Formulaire de connexion */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 md:p-10">
        <div className="w-full max-w-md">
          {/* Logo visible sur mobile (caché sur desktop car déjà à gauche) */}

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

              <h1 className="text-2xl font-bold text-gray-900">Bon retour !</h1>
              <p className="text-gray-500 mt-1">Connectez-vous pour accéder à votre accompagnement personnalisé</p>
            </div>

            <div className="mb-5">
              <GoogleLogin
                onSuccess={handleGoogleLogin}
                onError={() => setError('Connexion Google annulée ou impossible.')}
                text="continue_with"
                shape="pill"
                width="100%"
              />

              <div className="flex items-center gap-3 my-5">
                <div className="h-px flex-1 bg-gray-200" />
                <span className="text-xs text-gray-400">ou connexion par email</span>
                <div className="h-px flex-1 bg-gray-200" />
              </div>
            </div>


            {error && <Alert type="error" onClose={() => setError('')}>{error}</Alert>}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Adresse email</label>
                <div className="relative">
                  <FontAwesomeIcon icon={faEnvelope} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="email"
                    className="w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#e71c24]/20 focus:border-[#e71c24] transition-colors"
                    placeholder="vous@exemple.com"
                    value={form.email}
                    onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mot de passe</label>
                <div className="relative">
                  <FontAwesomeIcon icon={faLock} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    className="w-full pl-10 pr-10 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#e71c24]/20 focus:border-[#e71c24] transition-colors"
                    placeholder="••••••••"
                    value={form.password}
                    onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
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

              <button
                type="submit"
                className="w-full bg-[#e71c24] hover:bg-[#c4181f] text-white font-semibold py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-70"
                disabled={loading}
              >
                {loading ? <Spinner size="sm" /> : <FontAwesomeIcon icon={faRightToBracket} />}
                {loading ? 'Connexion en cours...' : 'Se connecter'}
              </button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-sm text-gray-500">
                Pas encore de compte ?{' '}
                <Link to="/register" className="text-[#e71c24] font-semibold hover:underline">
                  Créer un compte
                </Link>
              </p>

              {/* CONTACT RAPIDE */}
              <div className="mt-6 border-t pt-4 text-center">
                <p className="text-xs text-gray-400 mb-3">
                  Besoin d’aide ? Contactez-nous
                </p>

                <div className="flex justify-center gap-4">
                  {/* WhatsApp */}
                  <a
                    href="https://wa.me/261328643368"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 flex items-center justify-center rounded-full bg-green-100 text-green-600 hover:bg-green-200 transition"
                  >
                    <FontAwesomeIcon icon={faWhatsapp} />
                  </a>

                  {/* Email */}
                  <a
                    href="https://mail.google.com/mail/?view=cm&fs=1&to=contact@ucan-mih.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 flex items-center justify-center rounded-full bg-red-100 text-red-600 hover:bg-red-200 transition"
                  >
                    <FontAwesomeIcon icon={faEnvelope} />
                  </a>

                  {/* Facebook */}
                  <a
                    href="https://www.facebook.com/profile.php?id=61586446322731&locale=fr_FR"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 flex items-center justify-center rounded-full bg-blue-100 text-blue-600 hover:bg-blue-200 transition"
                  >
                    <FontAwesomeIcon icon={faFacebookF} />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Badges de confiance supplémentaires (visibles sur desktop et mobile) */}
          <div className="mt-6 flex flex-wrap justify-center gap-3 text-xs text-gray-400">
            <span className="flex items-center gap-1"><FontAwesomeIcon icon={faGlobe} className="w-3" /> Données sécurisées</span>
            <span className="flex items-center gap-1"><FontAwesomeIcon icon={faShieldHeart} className="w-3" /> RGPD</span>
            <span className="flex items-center gap-1"><FontAwesomeIcon icon={faPlane} className="w-3" /> 30+ destinations</span>
          </div>
        </div>
      </div>
    </div>
  );
}