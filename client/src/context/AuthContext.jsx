import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('eventease_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('eventease_token') || null);
  const [loading, setLoading] = useState(true);
  const [savedEvents, setSavedEvents] = useState(() => {
    const saved = localStorage.getItem('eventease_saved_events');
    return saved ? JSON.parse(saved) : [];
  });

  // Verify and fetch current profile on mount if token exists
  useEffect(() => {
    const verifyUser = async () => {
      if (token) {
        try {
          const res = await api.get('/auth/me');
          if (res.data?.data?.user) {
            setUser(res.data.data.user);
            localStorage.setItem('eventease_user', JSON.stringify(res.data.data.user));
          }
        } catch (err) {
          console.warn('[Auth] Session expired or invalid, logging out.');
          logout();
        }
      }
      setLoading(false);
    };

    verifyUser();
  }, [token]);

  // Sync saved events to localStorage
  useEffect(() => {
    localStorage.setItem('eventease_saved_events', JSON.stringify(savedEvents));
  }, [savedEvents]);

  const login = async (email, password) => {
    try {
      const res = await api.post('/auth/login', { email, password });
      const { token: newToken, user: newUser } = res.data.data;
      
      setToken(newToken);
      setUser(newUser);
      localStorage.setItem('eventease_token', newToken);
      localStorage.setItem('eventease_user', JSON.stringify(newUser));
      
      toast.success(`Welcome back, ${newUser.name}!`);
      return { success: true, user: newUser };
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid email or password.';
      toast.error(msg);
      return { success: false, error: msg };
    }
  };

  const register = async (userData) => {
    try {
      const res = await api.post('/auth/register', userData);
      const { token: newToken, user: newUser } = res.data.data;

      setToken(newToken);
      setUser(newUser);
      localStorage.setItem('eventease_token', newToken);
      localStorage.setItem('eventease_user', JSON.stringify(newUser));

      toast.success('Registration successful! Welcome to EventEase.');
      return { success: true, user: newUser };
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed.';
      toast.error(msg);
      return { success: false, error: msg };
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('eventease_token');
    localStorage.removeItem('eventease_user');
    toast.success('Signed out successfully.');
  };

  // Toggle saving an event
  const toggleSaveEvent = (eventId) => {
    setSavedEvents((prev) => {
      const isSaved = prev.includes(eventId);
      let updated;
      if (isSaved) {
        updated = prev.filter((id) => id !== eventId);
        toast('Event removed from saved list', { icon: '🔖' });
      } else {
        updated = [...prev, eventId];
        toast.success('Event saved to your list!');
      }
      return updated;
    });
  };

  const isEventSaved = (eventId) => savedEvents.includes(eventId);

  // Quick 1-click login as pre-seeded demo student
  const loginAsDemoStudent = async () => {
    return await login('student@eventease.com', 'Student@123456');
  };

  // Refresh profile info (e.g. after organizer application)
  const refreshUser = async () => {
    try {
      const res = await api.get('/auth/me');
      if (res.data?.data?.user) {
        setUser(res.data.data.user);
        localStorage.setItem('eventease_user', JSON.stringify(res.data.data.user));
      }
    } catch (err) {
      console.error('Failed to refresh user:', err);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        savedEvents,
        isAuthenticated: !!token && !!user,
        login,
        register,
        logout,
        toggleSaveEvent,
        isEventSaved,
        loginAsDemoStudent,
        refreshUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
export default AuthContext;
