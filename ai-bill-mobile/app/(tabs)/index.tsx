
import { useState, useEffect, useCallback } from 'react';
import { Text, View, Pressable, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { useFocusEffect } from 'expo-router';
import DateTimePicker from '@react-native-community/datetimepicker';
import { SafeAreaWrapper } from '@/components/SafeAreaWrapper';
import RecordCard from '@/components/RecordCard';
import { getRecords, Record } from '@/utils/api';

export default function HomeScreen() {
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

         // 获取数据的函数
         const fetchRecords = useCallback(async () => {
           setIsLoading(true);
           try {
             const dateStr = formatDate(date);
             // getRecords 会自动从 Supabase Session 获取用户 ID
             const data = await getRecords(undefined, dateStr);
             setRecords(data || []);
           } catch (error) {
             console.error('获取记录失败:', error);
             const errorMessage = error instanceof Error ? error.message : '获取记录失败，请稍后重试';
             Alert.alert('错误', errorMessage);
             setRecords([]);
           } finally {
             setIsLoading(false);
           }
         }, [date]);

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
    <SafeAreaWrapper className='flex-1'>
      <ScrollView className='flex-1' showsVerticalScrollIndicator={false}>
        <View className='gap-4 mx-4 py-4'>
          {/* 日期 */}
          <View className='flex-row justify-between items-center'> 
            <Text className='text-1xl font-bold'>{date.toLocaleDateString()}</Text>
            <Pressable onPress = {() => setShowDatePicker(true)}> 
              <Text className = 'text-gray-500'>选择日期</Text>
            </Pressable>
          </View>
          {/* 日期选择器 */}
          {show && (
            <DateTimePicker
              value={date}
              mode="date"
              display="inline"
              onChange={(event, selectedDate) => {
                setShowDatePicker(false);
                if (selectedDate) {
                  setDate(selectedDate);
                }
              }}
            />
          )}
          {/* 收入和支出 */}
          <View className='flex flex-row justify-between gap-2'> 
            <View className='flex-1 bg-green-50 rounded-lg p-4 flex items-center justify-center'>
              <View className='w-full flex-row p-2 items-center justify-between'>
                <Text className='text-1xl font-bold'>收入</Text>
                <Text className='text-1xl font-bold text-green-500'>{validRecords.filter(record => record.amount > 0).reduce((sum, record) => sum + record.amount, 0)}</Text>
              </View>
            </View>
            <View className='flex-1 bg-red-50 rounded-lg p-4 flex items-center justify-center'>
              <View className='w-full flex-row p-2 items-center justify-between'>
                <Text className='text-1xl font-bold'>支出</Text>
                <Text className='text-1xl font-bold text-red-500'>{validRecords.filter(record => record.amount < 0).reduce((sum, record) => sum + record.amount, 0)}</Text>
              </View>
            </View>
          </View>
          {/* 详细记录 */}
          <View className='bg-gray-100 rounded-lg py-4 px-2'> 
            <Text className='text-gray-600 font-bold mb-2 px-2'>详细记录</Text>
            {isLoading ? (
              <View className='py-8 items-center'>
                <ActivityIndicator size="large" color="#3b82f6" />
                <Text className='text-gray-400 mt-2'>加载中...</Text>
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
              <Text className='text-gray-400 text-center py-4'>暂无记录</Text>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaWrapper> 
  );
}


