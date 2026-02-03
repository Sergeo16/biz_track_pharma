import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useThemeStore, Theme } from '../store/themeStore';
import { useLanguageStore, Language, useTranslation } from '../store/languageStore';
import {
  LayoutDashboard,
  Building2,
  Users,
  Package,
  ShoppingCart,
  CreditCard,
  Bell,
  FileText,
  Settings,
  Wrench,
  LogOut,
  Palette,
  Globe,
} from 'lucide-react';

export default function Layout() {
  const { user, logout } = useAuthStore();
  const { theme, setTheme } = useThemeStore();
  const { language, setLanguage } = useLanguageStore();
  const t = useTranslation();
  const location = useLocation();
  const isAdmin = user?.role === 'SUPER_ADMIN';

  const themes: { value: Theme; label: string }[] = [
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

  const languages: { value: Language; label: string; flag: string }[] = [
    { value: 'fr', label: 'Français', flag: '🇫🇷' },
    { value: 'en', label: 'English', flag: '🇬🇧' },
    { value: 'zh', label: '中文', flag: '🇨🇳' },
  ];

  const menuItems = [
    { path: '/dashboard', icon: LayoutDashboard, label: t('dashboard') },
    { path: '/products', icon: Package, label: t('products') },
    { path: '/sales', icon: ShoppingCart, label: t('sales') },
    { path: '/subscriptions', icon: CreditCard, label: t('subscriptions') },
    { path: '/payments', icon: CreditCard, label: t('payments') },
    { path: '/alerts', icon: Bell, label: t('alerts') },
    { path: '/reports', icon: FileText, label: t('reports') },
    ...(isAdmin
      ? [
          { path: '/companies', icon: Building2, label: t('companies') },
          { path: '/users', icon: Users, label: t('users') },
          { path: '/system', icon: Settings, label: t('system') },
          { path: '/maintenance', icon: Wrench, label: t('maintenance') },
        ]
      : []),
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen bg-base-200">
      <div className="drawer lg:drawer-open">
        <input id="drawer-toggle" type="checkbox" className="drawer-toggle" />
        <div className="drawer-content flex flex-col">
          {/* Navbar */}
          <div className="navbar bg-base-100 shadow-lg lg:hidden">
            <div className="flex-none">
              <label htmlFor="drawer-toggle" className="btn btn-square btn-ghost">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  className="inline-block w-5 h-5 stroke-current"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M4 6h16M4 12h16M4 18h16"
                  ></path>
                </svg>
              </label>
            </div>
            <div className="flex-1">
              <a className="btn btn-ghost text-xl">BizTrack AI</a>
            </div>
          </div>

          {/* Main content */}
          <main className="flex-1 p-6">
            <Outlet />
          </main>
        </div>

        {/* Sidebar */}
        <div className="drawer-side">
          <label htmlFor="drawer-toggle" className="drawer-overlay"></label>
          <aside className="w-64 min-h-full bg-base-100">
            <div className="p-4">
              <h1 className="text-2xl font-bold">BizTrack AI</h1>
              <p className="text-sm text-base-content/70">
                {user?.company?.name || 'Administration'}
              </p>
            </div>

            <ul className="menu p-4 w-full">
              {menuItems.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      className={isActive(item.path) ? 'active' : ''}
                    >
                      <Icon className="w-5 h-5" />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="absolute bottom-0 w-full p-4 border-t space-y-2">
              {/* Theme Selector */}
              <div className="dropdown dropdown-top dropdown-end w-full">
                <label tabIndex={0} className="btn btn-ghost btn-sm w-full justify-start">
                  <Palette className="w-4 h-4" />
                  <span className="flex-1 text-left">
                    {themes.find((t) => t.value === theme)?.label || t('theme')}
                  </span>
                </label>
                <ul
                  tabIndex={0}
                  className="dropdown-content menu bg-base-100 rounded-box z-[1] w-full p-2 shadow max-h-60 overflow-y-auto"
                >
                  {themes.map((t) => (
                    <li key={t.value}>
                      <button
                        onClick={() => {
                          setTheme(t.value);
                        }}
                        className={theme === t.value ? 'active' : ''}
                      >
                        {t.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Language Selector */}
              <div className="dropdown dropdown-top dropdown-end w-full">
                <label tabIndex={0} className="btn btn-ghost btn-sm w-full justify-start">
                  <Globe className="w-4 h-4" />
                  <span className="flex-1 text-left">
                    {languages.find((l) => l.value === language)?.flag}{' '}
                    {languages.find((l) => l.value === language)?.label}
                  </span>
                </label>
                <ul
                  tabIndex={0}
                  className="dropdown-content menu bg-base-100 rounded-box z-[1] w-full p-2 shadow"
                >
                  {languages.map((lang) => (
                    <li key={lang.value}>
                      <button
                        onClick={() => {
                          setLanguage(lang.value);
                        }}
                        className={language === lang.value ? 'active' : ''}
                      >
                        {lang.flag} {lang.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* User Info */}
              <div className="flex items-center gap-2 mb-2">
                <div className="avatar placeholder">
                  <div className="bg-neutral text-neutral-content rounded-full w-10">
                    <span className="text-xs">
                      {user?.firstName?.[0]}
                      {user?.lastName?.[0]}
                    </span>
                  </div>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold">
                    {user?.firstName} {user?.lastName}
                  </p>
                  <p className="text-xs text-base-content/70">{user?.email}</p>
                </div>
              </div>
              <button
                onClick={logout}
                className="btn btn-ghost btn-sm w-full justify-start"
              >
                <LogOut className="w-4 h-4" />
                {t('logout')}
              </button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
