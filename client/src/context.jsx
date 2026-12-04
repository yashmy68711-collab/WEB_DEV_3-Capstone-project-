import { createContext, useContext, useEffect, useState } from 'react';
import { api } from './api.js';
const Ctx = createContext();
export const useAuth = () => useContext(Ctx);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null), [loading, setLoading] = useState(true), [t, setT] = useState(null);
  useEffect(() => {
    if (!localStorage.getItem('token')) return setLoading(false);
    api('/auth/me').then(setUser).catch(() => localStorage.removeItem('token')).finally(() => setLoading(false));
  }, []);
  const login = d => { localStorage.setItem('token', d.token); setUser(d.user); };
  const logout = () => { localStorage.removeItem('token'); setUser(null); };
  const toast = (msg, bad) => { setT({ msg, bad }); setTimeout(() => setT(null), 3200); };
  return <Ctx.Provider value={{ user, setUser, loading, login, logout, toast }}>{children}
    {t && <div className={'toast' + (t.bad ? ' bad' : '')} role="status">{t.msg}</div>}</Ctx.Provider>;
}
