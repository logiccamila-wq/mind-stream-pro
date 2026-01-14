import React, { createContext, useContext, useReducer, useEffect } from 'react';
import axios from 'axios';

interface User {
  id: string;
  email: string;
  name?: string;
  role?: 'user' | 'admin';
  app_metadata?: Record<string, unknown>;
  user_metadata?: Record<string, unknown>;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

type AuthAction =
  | { type: 'LOGIN_START' }
  | { type: 'LOGIN_SUCCESS'; payload: { user: User; token: string } }
  | { type: 'LOGIN_FAILURE' }
  | { type: 'LOGOUT' }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_USER'; payload: User };

const initialState: AuthState = {
  user: null,
  token: localStorage.getItem('token'),
  isLoading: true, // Start loading to check token
  isAuthenticated: false,
};

const authReducer = (state: AuthState, action: AuthAction): AuthState => {
  switch (action.type) {
    case 'LOGIN_START':
      return { ...state, isLoading: true };
    case 'LOGIN_SUCCESS':
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isLoading: false,
        isAuthenticated: true,
      };
    case 'LOGIN_FAILURE':
      return { ...state, isLoading: false, isAuthenticated: false };
    case 'LOGOUT':
      return { ...state, user: null, token: null, isAuthenticated: false };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_USER':
      return { ...state, user: action.payload, isAuthenticated: true, isLoading: false };
    default:
      return state;
  }
};

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || '/api',
  });

  // Add token to requests
  api.interceptors.request.use((config) => {
    // Get token from state or localStorage
    const token = state.token || localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  // Handle token expiration
  api.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401) {
        // Only logout if it's strictly an auth error (token invalid), not just bad credentials
        const isLoginEndpoint = error.config.url?.includes('/auth/login');
        if (!isLoginEndpoint) {
          logout();
        }
      }
      return Promise.reject(error);
    }
  );

  const checkAuth = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      dispatch({ type: 'SET_LOADING', payload: false });
      return;
    }

    try {
      // In a real app with backend, we would verify token here
      // For now, we trust if we have a token and maybe decode it or fetch profile
      // Let's try to fetch user profile
      const { data } = await api.get('/users/profile');

      // Backend returns { success: true, data: { user: ..., stats: ... } } or just data depending on response helper
      const userData = data.data?.user || data.user || data;

      if (userData) {
        dispatch({
          type: 'LOGIN_SUCCESS',
          payload: {
            user: userData,
            token: token
          }
        });
      } else {
        throw new Error('User not found');
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      logout();
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  const login = async (email: string, password: string) => {
    dispatch({ type: 'LOGIN_START' });
    try {
      const { data } = await api.post('/auth/login', { email, password });

      // Adaptation for new standard response format { success: true, data: { ... } }
      const responseData = data.data || data;
      const user = responseData.user;
      const token = responseData.token;

      localStorage.setItem('token', token);

      dispatch({
        type: 'LOGIN_SUCCESS',
        payload: { user, token },
      });
    } catch (error: any) {
      dispatch({ type: 'LOGIN_FAILURE' });
      const message = error.response?.data?.error || 'Login failed';
      throw new Error(message);
    }
  };

  const register = async (email: string, password: string, name: string) => {
    dispatch({ type: 'LOGIN_START' });
    try {
      const { data } = await api.post('/auth/register', { email, password, name });

      const responseData = data.data || data;
      const user = responseData.user;
      // Note: Register usually returns session/token, but if email confirm is needed it might differ
      // This assumes auto-login after register, or just success message

      if (responseData.session) {
        const token = responseData.session.access_token;
        localStorage.setItem('token', token);
        dispatch({
          type: 'LOGIN_SUCCESS',
          payload: { user, token },
        });
      } else {
        // If no session returned (e.g. email verification required), stop loading
        dispatch({ type: 'SET_LOADING', payload: false });
      }

    } catch (error: any) {
      dispatch({ type: 'SET_LOADING', payload: false });
      const message = error.response?.data?.error || 'Registration failed';
      throw new Error(message);
    }
  };

  const logout = async () => {
    try {
      // Optional: call logout endpoint
      await api.post('/auth/logout').catch(() => { });
    } finally {
      localStorage.removeItem('token');
      dispatch({ type: 'LOGOUT' });
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user: state.user,
        token: state.token,
        loading: state.isLoading,
        isAuthenticated: state.isAuthenticated,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
