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

import React, { useState, useEffect } from 'react';
import { Text, View, TextInput, Pressable, KeyboardAvoidingView, Platform, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaWrapper } from '@/components/SafeAreaWrapper';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';

export default function ResetPassword() {
  const router = useRouter();
  const { session } = useAuth();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isCheckingSession, setIsCheckingSession] = useState(true);

  // 检查是否有有效的 Session（用于密码重置）
  useEffect(() => {
    const checkSession = async () => {
      try {
        // 等待一下，让深度链接处理完成
        await new Promise(resolve => setTimeout(resolve, 500));
        
        const { data: { session: currentSession }, error } = await supabase.auth.getSession();
        
        console.log('重置密码页面 - Session 检查:', {
          hasSession: !!currentSession,
          error: error?.message,
          userId: currentSession?.user?.id
        });

        if (!currentSession) {
          Alert.alert(
            '提示', 
            '请通过邮箱重置链接访问此页面。如果已点击链接，请稍等片刻再试。',
            [
              { 
                text: '返回', 
                onPress: () => router.back() 
              },
              {
                text: '重试',
                onPress: () => {
                  setIsCheckingSession(true);
                  checkSession();
                }
              }
            ]
          );
        }
      } catch (error) {
        console.error('检查 Session 失败:', error);
      } finally {
        setIsCheckingSession(false);
      }
    };

    checkSession();
  }, [router]);

  const validatePassword = (pwd: string): boolean => {
    return pwd.length >= 6;
  };

  const handleResetPassword = async () => {
    if (!password.trim()) {
      Alert.alert('提示', '请输入新密码');
      return;
    }
    if (!validatePassword(password)) {
      Alert.alert('提示', '密码长度至少为 6 位');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('提示', '两次输入的密码不一致');
      return;
    }

    // 再次确认 Session
    const { data: { session: currentSession } } = await supabase.auth.getSession();
    if (!currentSession) {
      Alert.alert('错误', 'Session 已过期，请重新通过邮箱链接访问');
      return;
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase.auth.updateUser({
        password: password,
      });

      if (error) {
        console.error('重置密码失败:', error);
        Alert.alert('重置失败', error.message || '请重试');
      } else {
        Alert.alert('成功', '密码重置成功，请使用新密码登录', [
          {
            text: '确定',
            onPress: async () => {
              // 登出当前 Session（重置密码后的临时 Session）
              await supabase.auth.signOut();
              router.replace('/(tabs)/profile');
            },
          },
        ]);
      }
    } catch (error) {
      console.error('重置密码异常:', error);
      Alert.alert('错误', '重置密码时发生未知错误');
    } finally {
      setIsLoading(false);
    }
  };

  // 如果正在检查 Session，显示加载状态
  if (isCheckingSession) {
    return (
      <SafeAreaWrapper className='flex-1 bg-gray-50'>
        <View className='flex-1 justify-center items-center'>
          <ActivityIndicator size="large" color="#3B82F6" />
          <Text className='text-gray-500 mt-4'>正在验证...</Text>
        </View>
      </SafeAreaWrapper>
    );
  }

  return (
    <SafeAreaWrapper className='flex-1 bg-gray-50'>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className='flex-1'
      >
        <ScrollView
          className='flex-1'
          contentContainerStyle={{ flexGrow: 1 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps='handled'
        >
          <View className='flex-1 justify-center px-6 py-8'>
            {/* 标题区域 */}
            <View className='items-center mb-12'>
              <Text className='text-4xl font-bold text-gray-800 mb-2'>
                重置密码
              </Text>
              <Text className='text-gray-500 text-base text-center'>
                请输入您的新密码
              </Text>
            </View>

            {/* 密码重置表单 */}
            <View className='mb-6'>
              {/* 新密码输入 */}
              <View className='mb-4'>
                <Text className='text-gray-700 font-semibold mb-2'>新密码</Text>
                <View className='relative'>
                  <TextInput
                    className='bg-white rounded-xl px-4 py-4 text-gray-800 border border-gray-200 pr-12'
                    placeholder='请输入新密码（至少 6 位）'
                    placeholderTextColor='#9CA3AF'
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    autoCapitalize='none'
                    autoComplete='password-new'
                    autoCorrect={false}
                  />
                  <Pressable
                    onPress={() => setShowPassword(!showPassword)}
                    className='absolute right-4 top-0 bottom-0 justify-center'
                  >
                    <Text className='text-blue-500 font-semibold'>
                      {showPassword ? '隐藏' : '显示'}
                    </Text>
                  </Pressable>
                </View>
              </View>

              {/* 确认密码输入 */}
              <View className='mb-6'>
                <Text className='text-gray-700 font-semibold mb-2'>确认密码</Text>
                <View className='relative'>
                  <TextInput
                    className='bg-white rounded-xl px-4 py-4 text-gray-800 border border-gray-200 pr-12'
                    placeholder='请再次输入新密码'
                    placeholderTextColor='#9CA3AF'
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry={!showConfirmPassword}
                    autoCapitalize='none'
                    autoComplete='password-new'
                    autoCorrect={false}
                  />
                  <Pressable
                    onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                    className='absolute right-4 top-0 bottom-0 justify-center'
                  >
                    <Text className='text-blue-500 font-semibold'>
                      {showConfirmPassword ? '隐藏' : '显示'}
                    </Text>
                  </Pressable>
                </View>
              </View>

              {/* 重置按钮 */}
              <Pressable
                onPress={handleResetPassword}
                disabled={isLoading || !password.trim() || !confirmPassword.trim()}
                className={`rounded-xl py-4 px-6 items-center ${
                  isLoading || !password.trim() || !confirmPassword.trim()
                    ? 'bg-gray-300'
                    : 'bg-blue-500'
                }`}
              >
                {isLoading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text className='text-white font-bold text-lg'>重置密码</Text>
                )}
              </Pressable>
            </View>

            {/* 提示信息 */}
            <View className='mt-6'>
              <Text className='text-gray-500 text-sm text-center'>
                密码必须至少包含 6 个字符
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaWrapper>
  );
}
