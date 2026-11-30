import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // Start loading while verifying with backend!

  // Validate session with backend on initial app load & page refresh
  useEffect(() => {
    let isMounted = true;

    const verifySession = async () => {
      const token = localStorage.getItem('automotivemedium_token');

      // If no token exists in localStorage, user is definitely unauthenticated
      if (!token) {
        if (isMounted) {
          setUser(null);
          localStorage.removeItem('automotivemedium_user');
          setLoading(false);
        }
        return;
      }

      try {
        // Verify token with backend protected /api/auth/me endpoint
        const res = await api.get('/auth/me');
        if (isMounted) {
          if (res?.data) {
            setUser(res.data);
            localStorage.setItem('automotivemedium_user', JSON.stringify(res.data));
          } else {
            // Invalid data format returned
            setUser(null);
            localStorage.removeItem('automotivemedium_user');
            localStorage.removeItem('automotivemedium_token');
          }
        }
      } catch (err) {
        // Token is invalid, expired, or backend rejected authorization
        if (isMounted) {
          setUser(null);
          localStorage.removeItem('automotivemedium_user');
          localStorage.removeItem('automotivemedium_token');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    verifySession();

    return () => {
      isMounted = false;
    };
  }, []);

  const login = async (identifier, password) => {
    setLoading(true);
    try {
      const res = await api.post('/auth/login', {
        username: identifier ? identifier.trim() : '',
        email: identifier ? identifier.trim() : '',
        password,
      });

      if (res?.data && res.data.token) {
        const userData = res.data;
        setUser(userData);
        localStorage.setItem('automotivemedium_user', JSON.stringify(userData));
        localStorage.setItem('automotivemedium_token', userData.token);
        return { success: true, user: userData };
      }

      setUser(null);
      localStorage.removeItem('automotivemedium_user');
      localStorage.removeItem('automotivemedium_token');
      return { success: false, message: 'Invalid response received from server' };
    } catch (err) {
      setUser(null);
      localStorage.removeItem('automotivemedium_user');
      localStorage.removeItem('automotivemedium_token');
      return {
        success: false,
        message: err.message || 'Invalid username or password. Please try again.',
      };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (e) {
      try {
        await api.post('/admin/logout');
      } catch (err) {}
    }
    setUser(null);
    localStorage.removeItem('automotivemedium_user');
    localStorage.removeItem('automotivemedium_token');
  };

  const updateUser = (updated) => {
    setUser((prev) => {
      const merged = { ...prev, ...updated };
      localStorage.setItem('automotivemedium_user', JSON.stringify(merged));
      return merged;
    });
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, updateUser, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
