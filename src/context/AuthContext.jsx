import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../utils/api';
import {
  loadLocalOrders,
  loadRememberedAccount,
  loadSession,
  loadToken,
  loadUsers,
  saveRememberedAccount,
  saveSession,
} from '../utils/storage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function init() {
      const localUsers = loadUsers();
      if (localUsers.length > 0) {
        await api.migrateUsers(localUsers);
      }

      const localOrders = loadLocalOrders();
      if (localOrders.length > 0) {
        await api.migrateOrders(localOrders);
      }

      const token = loadToken();
      if (token) {
        const result = await api.me();
        if (result.success) {
          setUser(result.user);
        } else {
          saveSession(null);
        }
      } else {
        saveSession(null);
      }

      setLoading(false);
    }
    init();
  }, []);

  const login = async (email, password, rememberMe = false) => {
    const result = await api.login(email, password);

    if (!result.success) {
      return result;
    }

    if (!result.token) {
      return {
        success: false,
        error: 'Server auth error. Please restart with npm run dev and sign in again.',
      };
    }

    if (rememberMe) {
      saveRememberedAccount({ email: result.user.email, password });
    } else {
      saveRememberedAccount(null);
    }

    saveSession(result.user, result.token);
    setUser(result.user);
    return { success: true };
  };

  const register = async (name, email, password, phone) => {
    return api.register(name, email, password, phone);
  };

  const requestPasswordReset = async (email) => {
    return api.forgotPassword(email);
  };

  const resetPassword = async (email, code, newPassword) => {
    const result = await api.resetPassword(email, code, newPassword);

    if (result.success) {
      const remembered = loadRememberedAccount();
      if (remembered && remembered.email === email.toLowerCase()) {
        saveRememberedAccount({ email: email.toLowerCase(), password: newPassword });
      }
    }

    return result;
  };

  const logout = async () => {
    if (loadToken()) {
      await api.logout();
    }
    saveSession(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        requestPasswordReset,
        resetPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
