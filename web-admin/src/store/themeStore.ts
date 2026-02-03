import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export type Theme =
  | 'light'
  | 'dark'
  | 'valentine'
  | 'cupcake'
  | 'cyberpunk'
  | 'synthwave'
  | 'garden'
  | 'aqua'
  | 'luxury'
  | 'caramellatte'
  | 'abyss'
  | 'systeme';

interface ThemeState {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  applyTheme: (theme: Theme) => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      theme: 'light',
      setTheme: (theme: Theme) => {
        set({ theme });
        useThemeStore.getState().applyTheme(theme);
      },
      applyTheme: (theme: Theme) => {
        if (typeof document !== 'undefined') {
          const html = document.documentElement;
          html.setAttribute('data-theme', theme);
        }
      },
    }),
    {
      name: 'theme-storage',
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        if (state && typeof document !== 'undefined') {
          state.applyTheme(state.theme);
        }
      },
    }
  )
);
