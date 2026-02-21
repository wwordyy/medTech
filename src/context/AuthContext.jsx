import { createContext, useContext, useReducer, useEffect } from 'react';
import { auth } from '../api/api';

const AuthContext = createContext();
const STORAGE_KEY = 'medtech_user';

const initialState = { user: null, loading: false, error: null };

function authReducer(state, action) {
  switch (action.type) {
    case 'setUser':
      return { ...state, user: action.payload, loading: false, error: null };
    case 'logout':
      return { ...state, user: null };
    case 'loading':
      return { ...state, loading: true, error: null };
    case 'error':
      return { ...state, loading: false, error: action.payload };
    default:
      return state;
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const user = JSON.parse(saved);
        if (user && user.login) dispatch({ type: 'setUser', payload: user });
      } catch {
        localStorage.removeItem(STORAGE_KEY);
      }
    }
  }, []);

  const login = async (loginVal, password) => {
    dispatch({ type: 'loading' });
    try {
      const { user } = await auth.login(loginVal, password);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
      dispatch({ type: 'setUser', payload: user });
      return user;
    } catch (e) {
      dispatch({ type: 'error', payload: e.message });
      throw e;
    }
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY);
    dispatch({ type: 'logout' });
  };

  return (
    <AuthContext.Provider value={{ ...state, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth only inside AuthProvider');
  return ctx;
}
