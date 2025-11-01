import React, { useState } from 'react';
import { Text, View, TextInput, Pressable, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import { SafeAreaWrapper } from '@/components/SafeAreaWrapper';

export default function Account() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = () => {
    if (!email.trim()) {
      Alert.alert('提示', '请输入邮箱地址');
      return;
    }
    if (!password.trim()) {
      Alert.alert('提示', '请输入密码');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      Alert.alert('提示', '请输入有效的邮箱地址');
      return;
    }

    setIsLoading(true);
    
    // 模拟登录请求（暂时不连接接口）
    setTimeout(() => {
      setIsLoading(false);
      Alert.alert('提示', '登录成功！\n（当前为演示模式，未连接真实接口）');
      // TODO: 连接真实登录接口
      // loginAPI(email, password).then(...)
    }, 1500);
  };

  const handleRegister = () => {
    Alert.alert('提示', '注册功能开发中...');
  };

  const handleForgotPassword = () => {
    Alert.alert('提示', '忘记密码功能开发中...');
  };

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

              {/* 登录按钮 */}
              <Pressable
                onPress={handleLogin}
                disabled={isLoading}
                className={`rounded-xl py-4 px-6 items-center ${
                  isLoading || !email.trim() || !password.trim()
                    ? 'bg-gray-300'
                    : 'bg-blue-500'
                }`}
              >
                <Text className='text-white font-bold text-lg'>
                  {isLoading ? '登录中...' : '登录'}
                </Text>
              </Pressable>
            </View>

            {/* 分隔线 */}
            <View className='flex-row items-center mb-6'>
              <View className='flex-1 h-px bg-gray-300' />
              <Text className='mx-4 text-gray-500'>或</Text>
              <View className='flex-1 h-px bg-gray-300' />
            </View>

            {/* 注册 */}
            <View className='flex-row justify-center items-center'>
              <Text className='text-gray-600'>还没有账号？</Text>
              <Pressable onPress={handleRegister} className='ml-2'>
                <Text className='text-blue-500 font-semibold'>立即注册</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaWrapper>
  );
}

