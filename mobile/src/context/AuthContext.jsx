import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api, { loadApiBaseUrl } from '../api/client';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const bootstrap = async () => {
      try {
        await loadApiBaseUrl();
        const token = await AsyncStorage.getItem('sc_token');
        if (!token) {
          setLoading(false);
          return;
        }
        const res = await api.get('/auth/me');
        setUser(res.data.data);
      } catch {
        await AsyncStorage.multiRemove(['sc_token', 'sc_user']);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    bootstrap();
  }, []);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    const { token, user: loggedUser } = res.data.data;
    await AsyncStorage.setItem('sc_token', token);
    await AsyncStorage.setItem('sc_user', JSON.stringify(loggedUser));
    setUser(loggedUser);
    return loggedUser;
  };

  const logout = async () => {
    await AsyncStorage.multiRemove(['sc_token', 'sc_user']);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
