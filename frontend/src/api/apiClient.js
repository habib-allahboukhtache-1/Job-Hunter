import axios from 'axios';
import { supabase } from './supabase';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to inject the Supabase JWT token into every request
apiClient.interceptors.request.use(
  async (config) => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.access_token) {
      config.headers.Authorization = `Bearer ${session.access_token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response && error.response.status === 401) {
      // Token is invalid or expired, forcefully sign out
      try {
        await supabase.auth.signOut();
      } catch (e) {
        console.error('Failed to sign out gracefully, forcing local clear', e);
      }
      
      // Clear Supabase local storage keys manually to prevent zombie sessions
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith('sb-')) {
          localStorage.removeItem(key);
        }
      });
      
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default apiClient;
