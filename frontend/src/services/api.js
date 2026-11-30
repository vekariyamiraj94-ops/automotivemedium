import axios from 'axios';

// Normalize base API URL to ensure proper /api prefixing without duplicate or missing /api
const getBaseURL = () => {
  const envUrl = import.meta.env.VITE_API_URL;
  if (!envUrl || !envUrl.trim()) {
    // In local development, fall back to relative /api which Vite dev server proxies to http://localhost:5000
    return '/api';
  }

  const cleaned = envUrl.trim().replace(/\/+$/, ''); // Strip any trailing slashes
  // If the environment variable was provided without /api (e.g. https://automotivemedium.onrender.com), append /api
  if (!cleaned.endsWith('/api')) {
    return `${cleaned}/api`;
  }
  return cleaned;
};

const api = axios.create({
  baseURL: getBaseURL(),
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// Attach JWT token to requests & guard against duplicate /api prefix
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('automotivemedium_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Safety guard: if an endpoint was called with leading '/api/', normalize to prevent '/api/api/...'
    if (config.url && config.url.startsWith('/api/')) {
      config.url = config.url.replace(/^\/api/, '');
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Intercept responses for global error handling
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message =
      error.response?.data?.message || error.message || 'Something went wrong';
    return Promise.reject(new Error(message));
  }
);

export default api;
