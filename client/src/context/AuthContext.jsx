import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { API_URL, apiRequest } from '../api.js';

const AuthContext = createContext(null);

function readStoredUser() {
  try {
    return JSON.parse(localStorage.getItem('astrology_user'));
  } catch (error) {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('astrology_token'));
  const [user, setUser] = useState(readStoredUser);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('astrology_token')));

  useEffect(() => {
    const storedToken = localStorage.getItem('astrology_token');
    let ignore = false;

    async function validateSession() {
      if (!storedToken) {
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_URL}/api/auth/me`, {
          headers: { Authorization: `Bearer ${storedToken}` }
        });

        if (!response.ok) {
          throw new Error('Session expired');
        }

        const data = await response.json();
        if (!ignore) {
          setUser(data.user);
          localStorage.setItem('astrology_user', JSON.stringify(data.user));
        }
      } catch (error) {
        if (!ignore) {
          localStorage.removeItem('astrology_token');
          localStorage.removeItem('astrology_user');
          setToken(null);
          setUser(null);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    validateSession();

    return () => {
      ignore = true;
    };
  }, []);

  async function authenticate(endpoint, payload) {
    const data = await apiRequest(`/api/auth/${endpoint}`, {
      method: 'POST',
      body: payload
    });

    localStorage.setItem('astrology_token', data.token);
    localStorage.setItem('astrology_user', JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    return data;
  }

  function login(credentials) {
    return authenticate('login', credentials);
  }

  function register(details) {
    return authenticate('register', details);
  }

  function logout() {
    localStorage.removeItem('astrology_token');
    localStorage.removeItem('astrology_user');
    localStorage.removeItem('birthDetails');
    setToken(null);
    setUser(null);
  }

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: Boolean(token && user),
      login,
      register,
      logout
    }),
    [user, token, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
