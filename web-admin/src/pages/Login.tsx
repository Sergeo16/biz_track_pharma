import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useThemeStore, Theme } from '../store/themeStore';
import { useLanguageStore, Language, useTranslation } from '../store/languageStore';
import { toast } from 'react-hot-toast';
import { Palette, Globe } from 'lucide-react';
import api from '../services/api';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const login = useAuthStore((state) => state.login);
  const { theme, setTheme } = useThemeStore();
  const { language, setLanguage } = useLanguageStore();
  const t = useTranslation();
  const navigate = useNavigate();

  const themes: { value: string; label: string }[] = [
    { value: 'light', label: 'Clair' },
    { value: 'dark', label: 'Sombre' },
    { value: 'valentine', label: 'Valentine' },
    { value: 'cupcake', label: 'Cupcake' },
    { value: 'cyberpunk', label: 'Cyberpunk' },
    { value: 'synthwave', label: 'Synthwave' },
    { value: 'garden', label: 'Jardin' },
    { value: 'aqua', label: 'Aqua' },
    { value: 'luxury', label: 'Luxe' },
    { value: 'caramellatte', label: 'Caramel Latte' },
    { value: 'abyss', label: 'Abysse' },
    { value: 'systeme', label: 'Système' },
  ];

  const languages: { value: string; label: string; flag: string }[] = [
    { value: 'fr', label: 'Français', flag: '🇫🇷' },
    { value: 'en', label: 'English', flag: '🇬🇧' },
    { value: 'zh', label: '中文', flag: '🇨🇳' },
  ];

  // Load default theme from system config on mount (only if user hasn't set a theme)
  useEffect(() => {
    const themeStored = localStorage.getItem('theme-storage');
    const hasUserTheme = themeStored && JSON.parse(themeStored).state?.theme;
    
    if (!hasUserTheme) {
      // Try to load default theme from backend
      fetch('/api/system/config/default_theme')
        .then((res) => res.json())
        .then((data) => {
          if (data?.value) {
            setTheme(data.value as Theme);
          }
        })
        .catch(() => {
          // Ignore if backend not available or not logged in
        });
    }
  }, [setTheme]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await login(email, password);
      toast.success('Connexion réussie');
      navigate('/dashboard');
    } catch (error: any) {
      toast.error(error.message || 'Erreur de connexion');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-base-200">
      {/* Theme and Language Selectors - Top Right */}
      <div className="absolute top-4 right-4 flex gap-2">
        <div className="dropdown dropdown-bottom dropdown-end">
          <label tabIndex={0} className="btn btn-ghost btn-sm">
            <Palette className="w-4 h-4" />
          </label>
          <ul
            tabIndex={0}
            className="dropdown-content menu bg-base-100 rounded-box z-[1] w-52 p-2 shadow max-h-60 overflow-y-auto"
          >
            {themes.map((th) => (
              <li key={th.value}>
                <button
                  onClick={() => {
                    setTheme(th.value as Theme);
                  }}
                  className={theme === th.value ? 'active' : ''}
                >
                  {th.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="dropdown dropdown-bottom dropdown-end">
          <label tabIndex={0} className="btn btn-ghost btn-sm">
            <Globe className="w-4 h-4" />
          </label>
          <ul
            tabIndex={0}
            className="dropdown-content menu bg-base-100 rounded-box z-[1] w-52 p-2 shadow"
          >
            {languages.map((lang) => (
              <li key={lang.value}>
                <button
                  onClick={() => {
                    setLanguage(lang.value as Language);
                  }}
                  className={language === lang.value ? 'active' : ''}
                >
                  {lang.flag} {lang.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="card w-full max-w-md shadow-2xl bg-base-100">
        <div className="card-body">
          <h1 className="card-title text-3xl justify-center mb-4">
            BizTrack AI
          </h1>
          <p className="text-center text-base-content/70 mb-6">
            {t('login')}
          </p>

          <form onSubmit={handleSubmit}>
            <div className="form-control mb-4">
              <label className="label">
                <span className="label-text">Email</span>
              </label>
              <input
                type="email"
                placeholder="email@example.com"
                className="input input-bordered"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-control mb-6">
              <label className="label">
                <span className="label-text">
                  {language === 'fr'
                    ? 'Mot de passe'
                    : language === 'en'
                    ? 'Password'
                    : '密码'}
                </span>
              </label>
              <input
                type="password"
                placeholder="••••••••"
                className="input input-bordered"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary w-full"
              disabled={loading}
            >
              {loading ? (
                <span className="loading loading-spinner"></span>
              ) : language === 'fr' ? (
                'Se connecter'
              ) : language === 'en' ? (
                'Sign in'
              ) : (
                '登录'
              )}
            </button>
          </form>

          <div className="divider">Comptes de démonstration</div>

          <div className="text-sm space-y-2">
            <p>
              <strong>Super Admin:</strong> superadmin@biztrack.ai /
              SuperAdmin123!
            </p>
            <p>
              <strong>Owner:</strong> owner@pharmacy.demo / Owner123!
            </p>
            <p>
              <strong>Staff:</strong> staff@pharmacy.demo / Staff123!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
