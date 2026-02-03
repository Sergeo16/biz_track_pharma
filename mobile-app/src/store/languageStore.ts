import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import i18n from '../i18n';

type Language = 'fr' | 'en' | 'zh';

interface LanguageStore {
  language: Language;
  setLanguage: (lang: Language) => Promise<void>;
  loadLanguage: () => Promise<void>;
}

export const useLanguageStore = create<LanguageStore>((set) => ({
  language: 'fr',
  setLanguage: async (lang: Language) => {
    await AsyncStorage.setItem('app_language', lang);
    await i18n.changeLanguage(lang);
    set({ language: lang });
  },
  loadLanguage: async () => {
    const saved = await AsyncStorage.getItem('app_language');
    const lang = (saved as Language) || 'fr';
    await i18n.changeLanguage(lang);
    set({ language: lang });
  },
}));
