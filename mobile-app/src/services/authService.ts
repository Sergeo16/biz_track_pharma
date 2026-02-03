import axios from 'axios';
import { Platform } from 'react-native';

// Sur iOS/Android, utiliser l'adresse IP locale au lieu de localhost
// Remplacer par votre adresse IP locale (trouvable avec: ipconfig getifaddr en0 sur Mac)
const getApiUrl = () => {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }
  
  // En développement, utiliser l'adresse IP locale pour les appareils mobiles
  if (Platform.OS !== 'web') {
    // Remplacer par votre adresse IP locale (ex: 192.168.100.13)
    return 'http://192.168.100.13:3000/api';
  }
  
  // Pour le web, localhost fonctionne
  return 'http://localhost:3000/api';
};

const API_URL = getApiUrl();

// Configuration axios avec timeout
const axiosInstance = axios.create({
  timeout: 10000, // 10 secondes
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur pour logger les erreurs
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', {
      url: error.config?.url,
      method: error.config?.method,
      status: error.response?.status,
      message: error.message,
    });
    return Promise.reject(error);
  }
);

export const authService = {
  async login(email: string, password: string) {
    console.log('🌐 authService.login appelé');
    console.log('📍 API_URL:', API_URL);
    console.log('📧 Email:', email);
    
    try {
      console.log('📤 Envoi de la requête POST à:', `${API_URL}/auth/login`);
      const response = await axiosInstance.post(`${API_URL}/auth/login`, { email, password });
      console.log('✅ Réponse reçue:', { 
        status: response.status,
        hasData: !!response.data,
        hasAccessToken: !!response.data?.accessToken 
      });
      
      // Vérifier que la réponse contient les données attendues
      if (!response.data || !response.data.accessToken) {
        console.error('❌ Réponse invalide:', response.data);
        throw new Error('Réponse invalide du serveur');
      }
      
      return response.data;
    } catch (error: any) {
      console.error('❌ Erreur dans authService.login:', {
        message: error.message,
        code: error.code,
        response: error.response?.data,
        status: error.response?.status,
        url: error.config?.url
      });
      // Propager l'erreur pour qu'elle soit gérée par le composant
      throw error;
    }
  },

  async getMe(token: string) {
    try {
      const response = await axiosInstance.get(`${API_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error: any) {
      throw error;
    }
  },

  async refreshToken(refreshToken: string) {
    try {
      const response = await axiosInstance.post(`${API_URL}/auth/refresh`, { refreshToken });
      return response.data;
    } catch (error: any) {
      throw error;
    }
  },
};
