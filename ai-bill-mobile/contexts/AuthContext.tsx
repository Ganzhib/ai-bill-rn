/**
 * Copyright (c) 2025 甘智斌
 * 
 * Shadow-Time (流影时光) is licensed under Mulan PSL v2.
 * You can use this software according to the terms and conditions of the Mulan PSL v2.
 * You may obtain a copy of Mulan PSL v2 at:
 *         http://license.coscl.org.cn/MulanPSL2
 * 
 * THIS SOFTWARE IS PROVIDED ON AN "AS IS" BASIS, WITHOUT WARRANTIES OF ANY KIND,
 * EITHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO NON-INFRINGEMENT,
 * MERCHANTABILITY OR FIT FOR A PARTICULAR PURPOSE.
 * See the Mulan PSL v2 for more details.
 * 
 * @fileoverview [Brief description of this file]
 * @author 甘智斌
 * @created 2025
 */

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
    let subscription: { unsubscribe: () => void } | null = null;

    // 获取当前 Session（添加错误处理）
    supabase.auth.getSession()
      .then(({ data, error }: { data: { session: Session | null }; error: Error | null }) => {
        if (error) {
          console.error('获取 Session 失败:', error);
          // 不抛出错误，允许应用继续运行
        }
        setSession(data?.session || null);
        setLoading(false);
      })
      .catch((err) => {
        console.error('获取 Session 时发生异常:', err);
        setSession(null);
        setLoading(false);
      });

    // 监听认证状态变化（添加错误处理）
    try {
      const result = supabase.auth.onAuthStateChange((_event: string, session: Session | null) => {
        try {
          setSession(session);
          setLoading(false);
        } catch (err) {
          console.error('更新 Session 状态时发生错误:', err);
        }
      });
      subscription = result.data?.subscription || null;
    } catch (err) {
      console.error('设置认证状态监听器失败:', err);
      setLoading(false);
    }

    return () => {
      if (subscription) {
        try {
          subscription.unsubscribe();
        } catch (err) {
          console.error('取消订阅认证状态监听器失败:', err);
        }
      }
    };
  }, []);

  const value = {
    session,
    loading,
    user: session?.user ? { id: session.user.id, email: session.user.email } : null,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

