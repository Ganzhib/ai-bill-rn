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

import { supabase } from '@/lib/supabase';

// API 配置
// 注意：在 Expo 中，客户端环境变量必须以 EXPO_PUBLIC_ 开头才能访问
// 开发环境默认使用本地后端，生产环境通过环境变量配置
const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || 'http://localhost:8000';
console.log('=========================================================')
console.log('API_BASE_URL', API_BASE_URL);
console.log('=========================================================')
// 获取认证 Token，确保是最新的有效 token
const getAuthToken = async (): Promise<string | null> => {
  try {
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    
    if (sessionError || !session) {
      return null;
    }
    
    // 检查 token 是否即将过期（提前 5 分钟刷新）
    const now = Math.floor(Date.now() / 1000);
    const expiresAt = session.expires_at || 0;
    
    if (expiresAt - now < 300) {
      const { data: { session: refreshedSession }, error: refreshError } = 
        await supabase.auth.refreshSession();
      
      if (refreshError || !refreshedSession?.access_token) {
        return null;
      }
      
      return refreshedSession.access_token;
    }
    
    return session.access_token || null;
  } catch (error) {
    return null;
  }
};

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface ChatRequest {
  messages: ChatMessage[];
  user_id: string;
}

interface ChatResponse {
  text: string;
  records: {
    amount: number;
    title: string;
    date: string;
  } | null;
}

/**
 * 发送聊天消息到 API
 */
export async function sendChatMessage(
  messages: ChatMessage[],
  userId?: string
): Promise<ChatResponse> {
  try {
    // 获取当前用户 ID（从 Supabase Session）
    const { data: { session } } = await supabase.auth.getSession();
    const currentUserId = userId || session?.user?.id;
    
    if (!currentUserId) {
      throw new Error('用户未登录，请先登录');
    }

    const token = await getAuthToken();
    if (!token) {
      throw new Error('获取认证 Token 失败，请重新登录');
    }

    const requestBody: ChatRequest = {
      messages,
      user_id: currentUserId,
    };

    const response = await fetch(`${API_BASE_URL}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      if (response.status === 401) {
        // 401 错误可能是 token 过期，尝试刷新后重试一次
        try {
          const { data: { session: currentSession } } = await supabase.auth.getSession();
          
          if (!currentSession?.refresh_token) {
            throw new Error('登录已过期，请重新登录');
          }
          
          const { data: { session: refreshedSession }, error: refreshError } = 
            await supabase.auth.refreshSession();
          
          if (refreshError || !refreshedSession?.access_token) {
            throw new Error('登录已过期，请重新登录');
          }
          
          // 使用新 token 重试请求
          const retryResponse = await fetch(`${API_BASE_URL}/chat`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json',
              'Authorization': `Bearer ${refreshedSession.access_token}`,
            },
            body: JSON.stringify(requestBody),
          });
          
          if (!retryResponse.ok) {
            throw new Error('未授权访问，请重新登录');
          }
          
          const retryData: ChatResponse = await retryResponse.json();
          return retryData;
        } catch (refreshErr) {
          if (refreshErr instanceof Error && refreshErr.message.includes('登录已过期')) {
            throw refreshErr;
          }
          throw new Error('登录已过期，请重新登录');
        }
      }
      throw new Error(`请求失败: ${response.status} ${response.statusText}`);
    }

    const data: ChatResponse = await response.json();
    return data;
  } catch (error) {
    if (error instanceof TypeError && error.message.includes('Network request failed')) {
      throw new Error('网络连接失败，请检查服务器是否运行或网络连接');
    }
    throw error;
  }
}

// 账单记录接口类型
export interface Record {
  id: number;
  userId: string;
  amount: number;
  title: string;
  date: string;
  createdAt: string;
}

/**
 * 获取用户账单记录
 */
export async function getRecords(
  userId?: string,
  date?: string
): Promise<Record[]> {
  try {
    // 获取当前用户 ID（从 Supabase Session）
    const { data: { session } } = await supabase.auth.getSession();
    const currentUserId = userId || session?.user?.id;
    
    if (!currentUserId) {
      throw new Error('用户未登录，请先登录');
    }

    // 如果没有提供日期，使用今天的日期
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    const queryDate = date || todayStr;

    const token = await getAuthToken();
    if (!token) {
      throw new Error('获取认证 Token 失败，请重新登录');
    }

    const requestBody = {
      user_id: currentUserId,
      date: queryDate, // 格式: YYYY-MM-DD
    };

    const response = await fetch(`${API_BASE_URL}/records`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      if (response.status === 401) {
        // 401 错误可能是 token 过期，尝试刷新后重试一次
        try {
          const { data: { session: currentSession } } = await supabase.auth.getSession();
          
          if (!currentSession?.refresh_token) {
            throw new Error('登录已过期，请重新登录');
          }
          
          const { data: { session: refreshedSession }, error: refreshError } = 
            await supabase.auth.refreshSession();
          
          if (refreshError || !refreshedSession?.access_token) {
            throw new Error('登录已过期，请重新登录');
          }
          
          // 使用新 token 重试请求
          const retryResponse = await fetch(`${API_BASE_URL}/records`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json',
              'Authorization': `Bearer ${refreshedSession.access_token}`,
            },
            body: JSON.stringify(requestBody),
          });
          
          if (!retryResponse.ok) {
            if (retryResponse.status === 401) {
              throw new Error('登录已过期，请重新登录');
            }
            if (retryResponse.status === 500) {
              throw new Error('服务器内部错误');
            }
            throw new Error(`请求失败: ${retryResponse.status} ${retryResponse.statusText}`);
          }
          
          const retryData: Record[] = await retryResponse.json();
          return retryData || [];
        } catch (refreshErr) {
          if (refreshErr instanceof Error && refreshErr.message.includes('登录已过期')) {
            throw refreshErr;
          }
          throw new Error('登录已过期，请重新登录');
        }
      }
      if (response.status === 500) {
        throw new Error('服务器内部错误');
      }
      throw new Error(`请求失败: ${response.status} ${response.statusText}`);
    }

    const data: Record[] = await response.json();
    return data || [];
  } catch (error) {
    if (error instanceof TypeError && error.message.includes('Network request failed')) {
      throw new Error('网络连接失败，请检查服务器是否运行或网络连接');
    }
    throw error;
  }
}

