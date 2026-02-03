import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import api from '../services/api';
import { toast } from 'react-hot-toast';
import { Settings, Palette } from 'lucide-react';
import { useThemeStore, Theme } from '../store/themeStore';
import { useTranslation } from '../store/languageStore';

export default function SystemConfig() {
  const queryClient = useQueryClient();
  const { theme } = useThemeStore();
  const t = useTranslation();
  const [defaultTheme, setDefaultTheme] = useState<Theme>(theme);

  const { data: configs } = useQuery('system-configs', async () => {
    const response = await api.get('/system/config');
    return response.data;
  });

  const { data: defaultThemeConfig } = useQuery(
    'default-theme-config',
    async () => {
      try {
        const response = await api.get('/system/config/default_theme');
        if (response.data && response.data.value) {
          return { value: response.data.value };
        }
        return null;
      } catch {
        return null;
      }
    }
  );

  const setDefaultThemeMutation = useMutation(
    (theme: Theme) =>
      api.post('/system/config', {
        key: 'default_theme',
        value: theme,
        description: 'Thème par défaut de la plateforme',
        category: 'ui',
      }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('system-configs');
        queryClient.invalidateQueries('default-theme-config');
        toast.success('Thème par défaut défini');
      },
      onError: () => {
        toast.error('Erreur lors de la définition du thème par défaut');
      },
    }
  );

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

  useEffect(() => {
    if (defaultThemeConfig?.value) {
      setDefaultTheme(defaultThemeConfig.value as Theme);
    }
  }, [defaultThemeConfig, setDefaultTheme]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{t('system')}</h1>
        <p className="text-base-content/70">
          Configuration globale de la plateforme (Super Admin uniquement)
        </p>
      </div>

      {/* Default Theme Configuration */}
      <div className="card bg-base-100 shadow">
        <div className="card-body">
          <h2 className="card-title flex items-center gap-2">
            <Palette className="w-5 h-5" />
            {t('defaultTheme')}
          </h2>
          <p className="text-sm text-base-content/70 mb-4">
            Définir le thème par défaut pour tous les nouveaux utilisateurs
          </p>
          <div className="form-control">
            <label className="label">
              <span className="label-text">Thème par défaut</span>
            </label>
            <select
              className="select select-bordered w-full max-w-xs"
              value={defaultTheme}
              onChange={(e) => setDefaultTheme(e.target.value as Theme)}
            >
              {themes.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
          <div className="card-actions justify-end mt-4">
            <button
              className="btn btn-primary"
              onClick={() => setDefaultThemeMutation.mutate(defaultTheme)}
              disabled={setDefaultThemeMutation.isLoading}
            >
              {setDefaultThemeMutation.isLoading ? (
                <span className="loading loading-spinner"></span>
              ) : (
                t('setDefaultTheme')
              )}
            </button>
          </div>
          {defaultThemeConfig && (
            <div className="alert alert-info mt-4">
              <span>
                Thème par défaut actuel:{' '}
                <strong>
                  {themes.find((t) => t.value === defaultThemeConfig.value)
                    ?.label || defaultThemeConfig.value}
                </strong>
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="card bg-base-100 shadow">
        <div className="card-body">
          <h2 className="card-title">Paramètres système</h2>
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Clé</th>
                  <th>Valeur</th>
                  <th>Catégorie</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                {configs?.map((config: any) => (
                  <tr key={config.id}>
                    <td className="font-mono">{config.key}</td>
                    <td>
                      <pre className="text-xs">
                        {JSON.stringify(config.value, null, 2)}
                      </pre>
                    </td>
                    <td>
                      <span className="badge">{config.category || '-'}</span>
                    </td>
                    <td>{config.description || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
