import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Theme = 'light' | 'dark' | 'valentine' | 'cupcake' | 'cyberpunk' | 'synthwave' | 'garden' | 'aqua' | 'luxury' | 'caramellatte' | 'abyss' | 'systeme';

interface ThemeStore {
  theme: Theme;
  setTheme: (theme: Theme) => Promise<void>;
  loadTheme: () => Promise<void>;
}

export const useThemeStore = create<ThemeStore>((set) => ({
  theme: 'light',
  setTheme: async (theme: Theme) => {
    await AsyncStorage.setItem('app_theme', theme);
    set({ theme });
  },
  loadTheme: async () => {
    const saved = await AsyncStorage.getItem('app_theme');
    const theme = (saved as Theme) || 'light';
    set({ theme });
  },
}));
