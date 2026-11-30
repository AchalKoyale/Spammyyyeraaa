import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase, getSupabaseConfig } from '../lib/supabase';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  isAdmin: boolean;
  isLoading: boolean;
  isConfigured: boolean;
  login: (email: string, password: string) => Promise<{ error: Error | null }>;
  signUp: (email: string, password: string) => Promise<{ error: Error | null; message?: string }>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: Error | null; message?: string }>;
  loginAsDemoAdmin: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const OWNER_EMAIL = (import.meta.env.VITE_OWNER_EMAIL || 'achalkoyale@gmail.com').toLowerCase();

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const { isConfigured } = getSupabaseConfig();

  useEffect(() => {
    // Check if demo admin was stored in local mode
    const demoAdminUser = localStorage.getItem('SPAMMYERA_DEMO_ADMIN');
    if (!isConfigured && demoAdminUser) {
      try {
        const parsed = JSON.parse(demoAdminUser);
        setUser(parsed);
      } catch (e) {
        console.error(e);
      }
    }

    if (!isConfigured || !supabase) {
      setIsLoading(false);
      return;
    }

    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setIsLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      setIsLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [isConfigured]);

  // Check if currently signed in user is the owner/admin
  const isAdmin = Boolean(
    user && 
    (user.email?.toLowerCase() === OWNER_EMAIL || 
     user.user_metadata?.role === 'admin' || 
     user.id === 'demo-admin-id')
  );

  const login = async (email: string, password: string) => {
    if (!isConfigured || !supabase) {
      // Local fallback login
      if (email.toLowerCase() === OWNER_EMAIL || email.includes('admin') || email.includes('achal')) {
        const mockUser = {
          id: 'demo-admin-id',
          email,
          user_metadata: { role: 'admin', name: 'Achal Koyale' },
          app_metadata: {},
          aud: 'authenticated',
          created_at: new Date().toISOString()
        } as unknown as User;
        
        setUser(mockUser);
        localStorage.setItem('SPAMMYERA_DEMO_ADMIN', JSON.stringify(mockUser));
        return { error: null };
      } else {
        return { error: new Error('Invalid email or password. Only the authorized owner may access admin.') };
      }
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      setUser(data.user);
      setSession(data.session);
      return { error: null };
    } catch (err: any) {
      return { error: err };
    }
  };

  const signUp = async (email: string, password: string) => {
    if (!isConfigured || !supabase) {
      return { 
        error: null, 
        message: 'Supabase is not configured yet. Sign in with the demo owner credentials or configure your Supabase keys!' 
      };
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            role: email.toLowerCase() === OWNER_EMAIL ? 'admin' : 'viewer',
            display_name: 'Achal Koyale'
          }
        }
      });
      if (error) throw error;
      return { 
        error: null, 
        message: data.session ? 'Account created successfully!' : 'Check your email for the confirmation link.' 
      };
    } catch (err: any) {
      return { error: err };
    }
  };

  const resetPassword = async (email: string) => {
    if (!isConfigured || !supabase) {
      return { 
        error: null, 
        message: 'Password reset link simulated. Please configure Supabase for production email deliveries.' 
      };
    }

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/admin`
      });
      if (error) throw error;
      return { error: null, message: 'Password reset instructions have been sent to your email.' };
    } catch (err: any) {
      return { error: err };
    }
  };

  const logout = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setSession(null);
    localStorage.removeItem('SPAMMYERA_DEMO_ADMIN');
  };

  const loginAsDemoAdmin = () => {
    const mockUser = {
      id: 'demo-admin-id',
      email: OWNER_EMAIL,
      user_metadata: { role: 'admin', name: 'Achal Koyale' },
      app_metadata: {},
      aud: 'authenticated',
      created_at: new Date().toISOString()
    } as unknown as User;
    
    setUser(mockUser);
    localStorage.setItem('SPAMMYERA_DEMO_ADMIN', JSON.stringify(mockUser));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        isAdmin,
        isLoading,
        isConfigured,
        login,
        signUp,
        logout,
        resetPassword,
        loginAsDemoAdmin
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
