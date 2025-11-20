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


import { useState, useEffect, useCallback } from 'react';
import { Text, View, Pressable, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { DatePicker } from '@/components/DatePicker';
import { SafeAreaWrapper } from '@/components/SafeAreaWrapper';
import RecordCard from '@/components/RecordCard';
import { getRecords, Record } from '@/utils/api';
import { useAuth } from '@/contexts/AuthContext';

export default function HomeScreen() {
  const { user, loading: authLoading } = useAuth();
  const [date, setDate] = useState(new Date());
  const [show, setShowDatePicker] = useState(false);
  const [records, setRecords] = useState<Record[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // 格式化日期为 YYYY-MM-DD
  const formatDate = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // 获取数据的函数（只在用户已登录时调用）
  const fetchRecords = useCallback(async () => {
    // 如果认证还在加载中，或用户未登录，不获取数据
    if (authLoading || !user) {
      setRecords([]);
      return;
    }

    setIsLoading(true);
    try {
      const dateStr = formatDate(date);
      // getRecords 会自动从 Supabase Session 获取用户 ID
      const data = await getRecords(undefined, dateStr);
      setRecords(data || []);
    } catch (error) {
      console.error('获取记录失败:', error);
      const errorMessage = error instanceof Error ? error.message : '获取记录失败，请稍后重试';
      // 只在非"未登录"错误时显示提示
      if (!errorMessage.includes('未登录')) {
        Alert.alert('错误', errorMessage);
      }
      setRecords([]);
    } finally {
      setIsLoading(false);
    }
  }, [date, user, authLoading]);

  // 页面获得焦点时刷新数据
  useFocusEffect(
    useCallback(() => {
      fetchRecords();
    }, [fetchRecords])
  );

  // 日期变化时也刷新数据
  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  // 过滤掉不完整的记录
  const validRecords = records.filter(record => record.title && record.amount !== undefined);

  return (
    <SafeAreaWrapper className='flex-1 bg-[#f9fafb]'>
      <ScrollView className='flex-1' showsVerticalScrollIndicator={false}>
        <View className='gap-4 mx-4 py-4'>
          {/* 日期 */}
          <View className='flex-row justify-between items-center'>
            <Text className='text-1xl font-bold text-[#1f2937]'>{date.toLocaleDateString()}</Text>
            <Pressable onPress={() => setShowDatePicker(true)}>
              <Text className='text-[#6b7280] text-base'>选择日期</Text>
            </Pressable>
          </View>
          {/* 日期选择器 */}
          <DatePicker
            value={date}
            display="inline"
            show={show}
            onChange={(selectedDate) => {
              setShowDatePicker(false);
              setDate(selectedDate);
            }}
          />
          {/* 收入和支出 */}
          <View className='flex flex-row justify-between gap-3'>
            <View className='flex-1 bg-[#ecfdf5] rounded-xl p-4 flex items-center justify-center shadow-sm border border-[#d1fae5]'>
              <View className='w-full flex-row p-2 items-center justify-between'>
                <Text className='text-1xl font-bold text-[#065f46]'>收入</Text>
                <Text className='text-1xl font-bold text-[#10b981]'>{validRecords.filter(record => record.amount > 0).reduce((sum, record) => sum + record.amount, 0)}</Text>
              </View>
            </View>
            <View className='flex-1 bg-[#fef2f2] rounded-xl p-4 flex items-center justify-center shadow-sm border border-[#fecaca]'>
              <View className='w-full flex-row p-2 items-center justify-between'>
                <Text className='text-1xl font-bold text-[#991b1b]'>支出</Text>
                <Text className='text-1xl font-bold text-[#ef4444]'>{validRecords.filter(record => record.amount < 0).reduce((sum, record) => sum + record.amount, 0)}</Text>
              </View>
            </View>
          </View>
          {/* 详细记录 */}
          <View className='bg-white rounded-xl py-4 px-2 shadow-sm border border-[#e5e7eb]'>
            <Text className='text-[#374151] font-bold mb-2 px-2'>详细记录</Text>
            {authLoading ? (
              <View className='py-8 items-center'>
                <ActivityIndicator size="large" color="#6366f1" />
                <Text className='text-[#9ca3af] mt-2'>验证登录状态...</Text>
              </View>
            ) : !user ? (
              <Text className='text-[#9ca3af] text-center py-4'>请先登录查看记录</Text>
            ) : isLoading ? (
              <View className='py-8 items-center'>
                <ActivityIndicator size="large" color="#6366f1" />
                <Text className='text-[#9ca3af] mt-2'>加载中...</Text>
              </View>
            ) : validRecords.length > 0 ? (
              validRecords.map((record) => (
                <RecordCard
                  key={record.id}
                  record={{
                    id: record.id,
                    title: record.title,
                    amount: record.amount,
                    createdAt: record.date || record.createdAt
                  }}
                />
              ))
            ) : (
              <Text className='text-[#9ca3af] text-center py-4'>暂无记录</Text>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaWrapper>
  );
}


