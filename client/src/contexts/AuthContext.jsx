import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { userApi, adminApi, saveToken, removeToken } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [admin, setAdmin] = useState(null);
  const [userLoading, setUserLoading] = useState(true);
  const [adminLoading, setAdminLoading] = useState(true);

  const loadUser = useCallback(async () => {
    const t = localStorage.getItem('user_token');
    if (!t) { setUserLoading(false); return; }
    const r = await userApi.me();
    if (r.ok) setUser(r.data.user || r.data);
    else removeToken('user');
    setUserLoading(false);
  }, []);

  const loadAdmin = useCallback(async () => {
    const t = localStorage.getItem('admin_token');
    if (!t) { setAdminLoading(false); return; }
    const r = await adminApi.me();
    if (r.ok) setAdmin(r.data.admin || r.data);
    else removeToken('admin');
    setAdminLoading(false);
  }, []);

  useEffect(() => { loadUser(); loadAdmin(); }, [loadUser, loadAdmin]);

  async function loginUser(email, password) {
    const r = await userApi.login({ email, password });
    if (r.ok) { saveToken('user', r.data.token); setUser(r.data.user); }
    return r;
  }

  async function registerUser(data) {
    return userApi.register(data);
  }

  async function logoutUser() {
    await userApi.logout();
    removeToken('user');
    setUser(null);
  }

  async function loginAdmin(admin_name, password) {
    const r = await adminApi.login({ admin_name, password });
    if (r.ok) { saveToken('admin', r.data.token); setAdmin(r.data.admin); }
    return r;
  }

  async function logoutAdmin() {
    await adminApi.logout();
    removeToken('admin');
    setAdmin(null);
  }

  return (
    <AuthContext.Provider value={{
      user, setUser, userLoading,
      admin, setAdmin, adminLoading,
      loginUser, registerUser, logoutUser,
      loginAdmin, logoutAdmin,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
