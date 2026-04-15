import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';
import i18n from '../i18n';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);
  const [preferredLang, setPreferredLang] = useState('en');

  axios.defaults.baseURL = 'http://localhost:5000';

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      localStorage.setItem('token', token);
      fetchUser();
    } else {
      delete axios.defaults.headers.common['Authorization'];
      localStorage.removeItem('token');
      setUser(null);
      setLoading(false);
    }
  }, [token]);

  const fetchUser = async () => {
    try {
      const res = await axios.get('/api/auth/me');
      setUser(res.data);
      if(res.data.preferred_language) {
          setPreferredLang(res.data.preferred_language);
          i18n.changeLanguage(res.data.preferred_language);
      }
    } catch (err) {
      console.error(err);
      setToken(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (identifier, password) => {
    const res = await axios.post('/api/auth/login', { identifier, password });
    setToken(res.data.token);
    return res.data;
  };

  const register = async (userData) => {
    const res = await axios.post('/api/auth/register', userData);
    setToken(res.data.token);
    return res.data;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
  };

  const changeLanguage = async (lang) => {
    setPreferredLang(lang);
    i18n.changeLanguage(lang);
    if(user) {
        try {
            await axios.put('/api/auth/profile', { preferred_language: lang });
        } catch (e) { console.error("Failed to update language on backend"); }
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, preferredLang, changeLanguage }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
