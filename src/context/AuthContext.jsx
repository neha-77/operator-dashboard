import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import axios from 'axios';

// ─── Axios Instance (created ONCE, outside the component) ─────────────────────
// This ensures the interceptors are always attached and never accidentally ejected.
export const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// ─── Request interceptor – always attach the Bearer token ─────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response interceptor – auto-refresh on 401 ───────────────────────────────
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = localStorage.getItem('refreshToken');

      if (refreshToken) {
        try {
          const { data } = await axios.post('/api/operator/auth/refresh', { refreshToken });
          const newAccess  = data.accessToken;
          const newRefresh = data.refreshToken || refreshToken;

          localStorage.setItem('accessToken',  newAccess);
          localStorage.setItem('refreshToken', newRefresh);

          originalRequest.headers.Authorization = `Bearer ${newAccess}`;
          return api(originalRequest);
        } catch {
          // Refresh failed – wipe tokens so PrivateRoute redirects to /login
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
        }
      } else {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
      }
    }

    return Promise.reject(error);
  }
);

// ─── Auth Context ─────────────────────────────────────────────────────────────
const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};

// ─── Auth Provider ────────────────────────────────────────────────────────────
export const AuthProvider = ({ children }) => {
  const [user,         setUser]         = useState(null);
  const [token,        setToken]        = useState(localStorage.getItem('accessToken'));
  const [loading,      setLoading]      = useState(true);
  const [notification, setNotification] = useState(null);

  // ── Notification helpers ──────────────────────────────────────────────────
  const showNotification = useCallback((message, type = 'error') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  }, []);

  const clearNotification = useCallback(() => setNotification(null), []);

  // ── Token helpers ─────────────────────────────────────────────────────────
  const saveTokens = (accessToken, refreshToken) => {
    localStorage.setItem('accessToken',  accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    setToken(accessToken);
  };

  const clearTokens = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    setToken(null);
    setUser(null);
  };

  // ── On mount: rehydrate session ───────────────────────────────────────────
  // The request interceptor (above) will automatically attach the Bearer token,
  // so we just need to call /me – NO need to pass refreshToken as a query param.
  useEffect(() => {
    const bootstrap = async () => {
      const storedAccess  = localStorage.getItem('accessToken');
      const storedRefresh = localStorage.getItem('refreshToken');

      if (storedAccess) {
        try {
          // Interceptor attaches the Bearer header automatically
          const { data } = await api.get('/operator/auth/me');
          setUser(data.user || data);
          setToken(storedAccess);
        } catch {
          // Access token might be expired – try refresh
          if (storedRefresh) {
            try {
              const { data: rd } = await axios.post('/api/operator/auth/refresh', {
                refreshToken: storedRefresh,
              });
              const newAccess  = rd.accessToken;
              const newRefresh = rd.refreshToken || storedRefresh;
              saveTokens(newAccess, newRefresh);

              const { data: userData } = await api.get('/operator/auth/me');
              setUser(userData.user || userData);
            } catch {
              clearTokens();
            }
          } else {
            clearTokens();
          }
        }
      }

      setLoading(false);
    };

    bootstrap();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Register ───────────────────────────────────────────────────────────────
  const register = async (username, email, password) => {
    try {
      const { data } = await api.post('/operator/auth/register', { username, email, password });
      showNotification('Account created successfully! Please log in.', 'success');
      return { success: true, data };
    } catch (error) {
      const message =
        error.response?.status === 400
          ? error.response.data?.message || 'Validation error. Please check your inputs.'
          : error.response?.data?.message || 'Registration failed. Please try again.';
      showNotification(message, 'error');
      return { success: false, message };
    }
  };

  // ── Login ──────────────────────────────────────────────────────────────────
  const login = async (email, password) => {
    try {
      const { data } = await api.post('/operator/auth/login', { email, password });
      saveTokens(data.accessToken, data.refreshToken);
      // Prefer the full user object from the response; fall back to basic info
      setUser(data.user || { email });
      showNotification('Logged in successfully!', 'success');
      return { success: true };
    } catch (error) {
      const message =
        error.response?.status === 401
          ? 'Invalid credentials. Please check your email and password.'
          : error.response?.status === 400
          ? error.response.data?.message || 'Validation error. Please check your inputs.'
          : error.response?.data?.message || 'Login failed. Please try again.';
      showNotification(message, 'error');
      return { success: false, message };
    }
  };

  // ── Logout ─────────────────────────────────────────────────────────────────
  const logout = () => {
    clearTokens();
    showNotification('Logged out successfully.', 'success');
  };

  // ── Context value ──────────────────────────────────────────────────────────
  const value = {
    user,
    token,
    loading,
    notification,
    login,
    register,
    logout,
    showNotification,
    clearNotification,
    api,             // expose so every component uses the same authed instance
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;
