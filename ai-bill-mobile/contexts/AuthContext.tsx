import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { supabase } from '@/lib/supabase';

// Session 类型定义（避免类型导入错误）
interface Session {
  access_token: string;
  refresh_token: string;
  expires_at?: number;
  expires_in?: number;
  token_type: string;
  user: {
    id: string;
    email?: string;
    [key: string]: any;
  };
}

interface AuthContextType {
  session: Session | null;
  loading: boolean;
  user: { id: string; email?: string } | null;
}

const AuthContext = createContext<AuthContextType>({
  session: null,
  loading: true,
  user: null,
});

export const useAuth = () => useContext(AuthContext);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 获取当前 Session
    supabase.auth.getSession().then(({ data, error }: { data: { session: Session | null }; error: Error | null }) => {
      if (error) {
        console.error('获取 Session 失败:', error);
      }
      setSession(data.session);
      setLoading(false);
    });

    // 监听认证状态变化
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event: string, session: Session | null) => {
      setSession(session);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const value = {
    session,
    loading,
    user: session?.user ? { id: session.user.id, email: session.user.email } : null,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

