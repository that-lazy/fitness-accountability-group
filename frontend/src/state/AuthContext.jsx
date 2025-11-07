import PropTypes from 'prop-types';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useNavigate } from 'react-router-dom';

import { apiClient } from '../services/apiClient.js';

const AuthContext = createContext(null);

const TOKEN_KEY = 'fitness-accountability:token';

export const AuthProvider = ({ children }) => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [loading, setLoading] = useState(Boolean(token));

  useEffect(() => {
    if (!token) return;

    const fetchProfile = async () => {
      try {
        const { data } = await apiClient.get('/auth/me', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUser(data.user);
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error('Failed to load profile', error);
        setToken(null);
        localStorage.removeItem(TOKEN_KEY);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [token]);

  const handleAuthSuccess = useCallback((payload) => {
    const { token: nextToken, user: nextUser } = payload;
    setToken(nextToken);
    setUser(nextUser);
    localStorage.setItem(TOKEN_KEY, nextToken);
  }, []);

  const login = useCallback(
    async (credentials) => {
      const { data } = await apiClient.post('/auth/login', credentials);
      handleAuthSuccess(data);
      navigate('/dashboard');
      return data.user;
    },
    [handleAuthSuccess, navigate]
  );

  const register = useCallback(
    async (payload) => {
      const { data } = await apiClient.post('/auth/register', payload);
      handleAuthSuccess(data);
      navigate('/dashboard');
      return data.user;
    },
    [handleAuthSuccess, navigate]
  );

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem(TOKEN_KEY);
    navigate('/login');
  }, [navigate]);

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: Boolean(user?.id || user?._id),
      login,
      register,
      logout,
    }),
    [loading, login, logout, register, token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export const useAuth = () => {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return value;
};
