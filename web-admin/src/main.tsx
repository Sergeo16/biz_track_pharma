import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from 'react-query';
import { Toaster } from 'react-hot-toast';
import App from './App';
import './index.css';
import api from './services/api';

// Initialize auth token from storage on app start
const stored = localStorage.getItem('auth-storage');
if (stored) {
  try {
    const parsed = JSON.parse(stored);
    if (parsed.state?.accessToken) {
      api.defaults.headers.common['Authorization'] = `Bearer ${parsed.state.accessToken}`;
    }
  } catch (e) {
    // Ignore parse errors
  }
}

// Initialize theme from storage
const themeStored = localStorage.getItem('theme-storage');
const html = document.documentElement;

if (themeStored) {
  try {
    const parsed = JSON.parse(themeStored);
    if (parsed.state?.theme) {
      html.setAttribute('data-theme', parsed.state.theme);
    } else {
      html.setAttribute('data-theme', 'light');
    }
  } catch (e) {
    html.setAttribute('data-theme', 'light');
  }
} else {
  html.setAttribute('data-theme', 'light');
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
      <Toaster position="top-right" />
    </QueryClientProvider>
  </React.StrictMode>,
);
