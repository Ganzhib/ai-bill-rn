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

import FontAwesome from '@expo/vector-icons/FontAwesome';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/useColorScheme';
import { AuthProvider } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import '../global.css'

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from 'expo-router';

export const unstable_settings = {
  // Ensure that reloading on `/modal` keeps a back button present.
  initialRouteName: '(tabs)',
};

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

// 设置全局错误处理（防止未捕获的错误导致应用崩溃）
if (typeof global !== 'undefined') {
  try {
    // React Native 的全局错误处理
    const ErrorUtils = (global as any).ErrorUtils;
    if (ErrorUtils) {
      const originalHandler = ErrorUtils.getGlobalHandler?.();
      
      ErrorUtils.setGlobalHandler((error: Error, isFatal?: boolean) => {
        console.error('全局错误捕获:', error, '是否致命:', isFatal);
        
        // 如果是致命错误，记录但不立即崩溃
        if (isFatal) {
          console.error('致命错误，但应用将继续运行:', error);
          // 可以在这里添加崩溃报告服务（如 Sentry）
        }
        
        // 调用原始处理器（如果存在）
        if (originalHandler) {
          originalHandler(error, isFatal);
        }
      });
    }

    // 捕获未处理的 Promise rejection（Web 环境）
    if (typeof global.addEventListener !== 'undefined') {
      global.addEventListener('unhandledrejection', (event: any) => {
        console.error('未处理的 Promise rejection:', event.reason);
        // 阻止默认行为（应用崩溃）
        if (event.preventDefault) {
          event.preventDefault();
        }
      });
    }
  } catch (err) {
    console.warn('设置全局错误处理失败:', err);
  }
}

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
    ...FontAwesome.font,
  });

  // 应用状态监听器引用，用于清理
  const appStateSubscription = useRef<{ remove: () => void } | null>(null);

  // 初始化 Supabase 自动刷新和 AppState 监听
  useEffect(() => {
    try {
      // 应用启动时立即开始自动刷新
      supabase.auth.startAutoRefresh();

      // 应用状态变化时管理 Token 刷新
      const subscription = AppState.addEventListener('change', (state: AppStateStatus) => {
        try {
          if (state === 'active') {
            supabase.auth.startAutoRefresh();
          } else {
            supabase.auth.stopAutoRefresh();
          }
        } catch (err) {
          console.error('AppState 监听器错误:', err);
        }
      });

      appStateSubscription.current = subscription;

      return () => {
        if (appStateSubscription.current) {
          appStateSubscription.current.remove();
          appStateSubscription.current = null;
        }
      };
    } catch (err) {
      console.error('初始化 Supabase 自动刷新失败:', err);
    }
  }, []);

  // 字体加载错误处理（不直接抛出，而是记录错误）
  useEffect(() => {
    if (error) {
      console.error('字体加载失败:', error);
      // 不抛出错误，允许应用继续运行（可能会使用默认字体）
      // 如果需要，可以显示用户友好的错误提示
    }
  }, [error]);

  useEffect(() => {
    if (loaded && !error) {
      SplashScreen.hideAsync().catch((err) => {
        console.error('隐藏启动屏失败:', err);
      });
    }
  }, [loaded, error]);

  if (!loaded && !error) {
    return null;
  }

  return <RootLayoutNav />;
}

function RootLayoutNav() {
  const colorScheme = useColorScheme();

  return (
    <AuthProvider>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
        </Stack>
      </ThemeProvider>
    </AuthProvider>
  );
}
