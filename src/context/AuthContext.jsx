import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { isAuthorizedAdminEmail } from '../lib/config';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [adminProfile, setAdminProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const verifyAdminRole = useCallback(async (currentSession) => {
    if (!supabase || !currentSession?.user) {
      setIsSuperAdmin(false);
      setAdminProfile(null);
      return false;
    }

    const email = currentSession.user.email || '';
    if (!isAuthorizedAdminEmail(email)) {
      // Immediately reject any account outside the exact two authorized Super Admins
      setIsSuperAdmin(false);
      setAdminProfile(null);
      await supabase.auth.signOut();
      return false;
    }

    // Double-check against the database RPC (server-side / Postgres RLS authority)
    const { data: allowed, error: rpcError } = await supabase.rpc('is_super_admin');
    if (rpcError || !allowed) {
      setIsSuperAdmin(false);
      setAdminProfile(null);
      return false;
    }

    const { data: row } = await supabase
      .from('authorized_admins')
      .select('email, full_name, title, role')
      .ilike('email', email)
      .maybeSingle();

    setIsSuperAdmin(true);
    setAdminProfile(row || { email, full_name: email, title: 'Super Admin', role: 'super_admin' });
    return true;
  }, []);

  useEffect(() => {
    let active = true;
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return undefined;
    }

    supabase.auth.getSession().then(async ({ data }) => {
      if (!active) return;
      const sess = data?.session || null;
      setSession(sess);
      setUser(sess?.user || null);
      if (sess) {
        await verifyAdminRole(sess);
      }
      if (active) setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      setUser(nextSession?.user || null);
      if (nextSession) {
        await verifyAdminRole(nextSession);
      } else {
        setIsSuperAdmin(false);
        setAdminProfile(null);
      }
      if (active) setLoading(false);
    });

    return () => {
      active = false;
      listener?.subscription?.unsubscribe();
    };
  }, [verifyAdminRole]);

  const signIn = async (email, password) => {
    if (!supabase) {
      throw new Error('Supabase database is not configured yet.');
    }
    const cleanEmail = email.trim().toLowerCase();
    if (!isAuthorizedAdminEmail(cleanEmail)) {
      throw new Error('Access denied. This email is not an authorized Super Admin account.');
    }
    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });
    if (error) throw error;
    const verified = await verifyAdminRole(data.session);
    if (!verified) {
      await supabase.auth.signOut();
      throw new Error('Administrator role verification failed at the database level.');
    }
    return data;
  };

  const signOut = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setSession(null);
    setUser(null);
    setIsSuperAdmin(false);
    setAdminProfile(null);
  };

  const requestPasswordReset = async (email) => {
    if (!supabase) {
      throw new Error('Supabase database is not configured yet.');
    }
    const cleanEmail = email.trim().toLowerCase();
    if (!isAuthorizedAdminEmail(cleanEmail)) {
      throw new Error('Password recovery is only available for authorized Super Admin accounts.');
    }
    const redirectTo = `${window.location.origin}${import.meta.env.BASE_URL}admin/reset-password`;
    const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
      redirectTo,
    });
    if (error) throw error;
  };

  const updatePassword = async (newPassword) => {
    if (!supabase) {
      throw new Error('Supabase database is not configured yet.');
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) throw error;
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        isSuperAdmin,
        adminProfile,
        loading,
        isConfigured: isSupabaseConfigured,
        signIn,
        signOut,
        requestPasswordReset,
        updatePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
