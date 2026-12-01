// src/context/AuthContext.jsx
import { createContext, useContext, useState } from 'react';
import { ROLES } from '../constants/roles';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('auth_user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem('auth_token') || null;
    } catch {
      return null;
    }
  });

  /**
   * Đăng nhập người dùng và lưu thông tin phiên xác thực
   * Hỗ trợ cả login(userData, token) và login({ user, token })
   */
  const login = (userData, jwtToken = null) => {
    let resolvedUser = userData;
    let resolvedToken = jwtToken;

    if (userData && typeof userData === 'object' && userData.user && userData.token) {
      resolvedUser = userData.user;
      resolvedToken = userData.token;
    } else if (userData && userData.token && !resolvedToken) {
      resolvedToken = userData.token;
    }

    const fullUser = {
      id: resolvedUser?.id || 'USR-001',
      hoTen: resolvedUser?.hoTen || 'Người dùng',
      email: resolvedUser?.email || '',
      vaiTro: resolvedUser?.vaiTro || ROLES.STUDENT,
      soDienThoai: resolvedUser?.soDienThoai || '',
      anhDaiDien: resolvedUser?.anhDaiDien || null,
    };

    setUser(fullUser);
    localStorage.setItem('auth_user', JSON.stringify(fullUser));

    if (resolvedToken) {
      setToken(resolvedToken);
      localStorage.setItem('auth_token', resolvedToken);
    }

    return { user: fullUser, token: resolvedToken };
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('auth_user');
    localStorage.removeItem('auth_token');
  };

  const updateUser = (updates) => {
    setUser((currentUser) => {
      const nextUser = { ...currentUser, ...updates };
      localStorage.setItem('auth_user', JSON.stringify(nextUser));
      return nextUser;
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        logout,
        updateUser,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
