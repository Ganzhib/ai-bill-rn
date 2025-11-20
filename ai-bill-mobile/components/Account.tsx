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

import React, { useState } from 'react';
import { Text, View, TextInput, Pressable, KeyboardAvoidingView, Platform, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaWrapper } from '@/components/SafeAreaWrapper';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';

export default function Account() {
  const { session, user } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isRegisterMode, setIsRegisterMode] = useState(false);

  const validateEmail = (email: string): boolean => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleLogin = async () => {
    if (!email.trim()) {
      Alert.alert('提示', '请输入邮箱地址');
      return;
    }
    if (!password.trim()) {
      Alert.alert('提示', '请输入密码');
      return;
    }
    if (!validateEmail(email)) {
      Alert.alert('提示', '请输入有效的邮箱地址');
      return;
    }

    setIsLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password,
      });

      if (error) {
        Alert.alert('登录失败', error.message);
      } else {
        setEmail('');
        setPassword('');
      }
    } catch (error) {
      Alert.alert('错误', '登录时发生未知错误');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!email.trim()) {
      Alert.alert('提示', '请输入邮箱地址');
      return;
    }
    if (!password.trim()) {
      Alert.alert('提示', '请输入密码');
      return;
    }
    if (password.length < 6) {
      Alert.alert('提示', '密码长度至少为 6 位');
      return;
    }
    if (!validateEmail(email)) {
      Alert.alert('提示', '请输入有效的邮箱地址');
      return;
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password: password,
      });

      if (error) {
        Alert.alert('注册失败', error.message);
      } else if (!data.session) {
        Alert.alert('注册成功', '请检查邮箱验证邮件以完成注册');
        setEmail('');
        setPassword('');
        setIsRegisterMode(false);
      } else {
        setEmail('');
        setPassword('');
        setIsRegisterMode(false);
      }
    } catch (error) {
      Alert.alert('错误', '注册时发生未知错误');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignOut = async () => {
    setIsLoading(true);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        Alert.alert('登出失败', error.message);
      }
    } catch (error) {
      Alert.alert('错误', '登出时发生未知错误');
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      Alert.alert('提示', '请输入邮箱地址');
      return;
    }
    if (!validateEmail(email)) {
      Alert.alert('提示', '请输入有效的邮箱地址');
      return;
    }

    setIsLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: 'ai-bill-mobile://reset-password',
      });

      if (error) {
        Alert.alert('发送失败', error.message);
      } else {
        Alert.alert('已发送', '请检查邮箱中的密码重置链接');
      }
    } catch (error) {
      Alert.alert('错误', '发送重置邮件时发生未知错误');
    } finally {
      setIsLoading(false);
    }
  };

  // 如果已登录，显示用户信息和登出按钮
  if (session && user) {
    return (
      <SafeAreaWrapper className='flex-1 bg-gray-50'>
        <ScrollView
          className='flex-1'
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24 }}
          showsVerticalScrollIndicator={false}
        >
          <View className='items-center mb-8'>
            <Text className='text-4xl font-bold text-gray-800 mb-2'>
              欢迎回来
            </Text>
            <Text className='text-gray-500 text-base'>
              {user.email}
            </Text>
          </View>

          <View className='bg-white rounded-xl p-6 mb-6'>
            <View className='mb-4'>
              <Text className='text-gray-600 mb-1'>用户 ID</Text>
              <Text className='text-gray-800 font-medium'>{user.id}</Text>
            </View>
            <View className='mb-4'>
              <Text className='text-gray-600 mb-1'>邮箱</Text>
              <Text className='text-gray-800 font-medium'>{user.email}</Text>
            </View>
          </View>

          <Pressable
            onPress={handleSignOut}
            disabled={isLoading}
            className={`rounded-xl py-4 px-6 items-center ${
              isLoading ? 'bg-gray-300' : 'bg-red-500'
            }`}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text className='text-white font-bold text-lg'>登出</Text>
            )}
          </Pressable>
        </ScrollView>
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
                欢迎回来
              </Text>
              <Text className='text-gray-500 text-base'>
                登录以管理您的账单
              </Text>
            </View>

            {/* 登录表单 */}
            <View className='mb-6'>
              {/* 邮箱输入 */}
              <View className='mb-4'>
                <Text className='text-gray-700 font-semibold mb-2'>邮箱</Text>
                <TextInput
                  className='bg-white rounded-xl px-4 py-4 text-gray-800 border border-gray-200'
                  placeholder='请输入邮箱地址'
                  placeholderTextColor='#9CA3AF'
                  value={email}
                  onChangeText={setEmail}
                  keyboardType='email-address'
                  autoCapitalize='none'
                  autoComplete='email'
                  autoCorrect={false}
                />
              </View>

              {/* 密码输入 */}
              <View className='mb-6'>
                <Text className='text-gray-700 font-semibold mb-2'>密码</Text>
                <View className='relative'>
                  <TextInput
                    className='bg-white rounded-xl px-4 py-4 text-gray-800 border border-gray-200 pr-12'
                    placeholder='请输入密码'
                    placeholderTextColor='#9CA3AF'
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    autoCapitalize='none'
                    autoComplete='password'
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

              {/* 忘记密码 */}
              <Pressable onPress={handleForgotPassword} className='self-end mb-6'>
                <Text className='text-blue-500 font-medium'>忘记密码？</Text>
              </Pressable>

              {/* 登录/注册按钮 */}
              <Pressable
                onPress={isRegisterMode ? handleRegister : handleLogin}
                disabled={isLoading || !email.trim() || !password.trim()}
                className={`rounded-xl py-4 px-6 items-center ${
                  isLoading || !email.trim() || !password.trim()
                    ? 'bg-gray-300'
                    : 'bg-blue-500'
                }`}
              >
                {isLoading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text className='text-white font-bold text-lg'>
                    {isRegisterMode ? '注册' : '登录'}
                  </Text>
                )}
              </Pressable>
            </View>

            {/* 分隔线 */}
            <View className='flex-row items-center mb-6'>
              <View className='flex-1 h-px bg-gray-300' />
              <Text className='mx-4 text-gray-500'>或</Text>
              <View className='flex-1 h-px bg-gray-300' />
            </View>

            {/* 注册/登录切换 */}
            <View className='flex-row justify-center items-center'>
              <Text className='text-gray-600'>
                {isRegisterMode ? '已有账号？' : '还没有账号？'}
              </Text>
              <Pressable
                onPress={() => {
                  setIsRegisterMode(!isRegisterMode);
                  setEmail('');
                  setPassword('');
                }}
                className='ml-2'
              >
                <Text className='text-blue-500 font-semibold'>
                  {isRegisterMode ? '立即登录' : '立即注册'}
                </Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaWrapper>
  );
}

