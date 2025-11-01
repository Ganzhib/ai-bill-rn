
import { useState} from 'react';
import {  Text, View, Pressable, ScrollView } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { SafeAreaWrapper } from '@/components/SafeAreaWrapper';
import RecordCard from '@/components/RecordCard';
export default function HomeScreen() {
  const [date, setDate] = useState(new Date());
  const [show, setShowDatePicker] = useState(false);
  const records = [
    {
      id: 1,
      title: '收入',
      amount: 1000,
      createdAt: '2025-04-14'
    },
    {
      id: 2,
      title: '支出',
      amount: -500,
      createdAt: '2025-04-15'
    },
    {
      id: 3,
      title: '转账',
      amount: -1000,
      createdAt: '2025-04-16'
    },
    {
      id: 4,
      title: '转账',
      amount: 1000,
      createdAt: '2025-04-17'
    },
    {
      id: 5,
      title: '转账',
      amount: -1000,
      createdAt: '2025-04-18'
    },
    {
      id: 6,
      title: '转账',
      amount: 1000,
      createdAt: '2025-04-19'
    },
    {
      id: 7,
      title: '转账',
      amount: -1000,
      createdAt: '2025-04-20'
    }
    ,
    {
      id: 8,
      title: '转账',
      amount: -1000,
      createdAt: '2025-04-20'
    },
    {
      id: 9,
      title: '转账',
      amount: 1000,
      createdAt: '2025-04-21'
    },
    {
      id: 10,
      title: '转账',
      amount: 1000,
      createdAt: '2025-04-21'
    },
    {
      id: 11,
      title: '转账',
      amount: 1000,
      createdAt: '2025-04-21'
    },
    {
      id: 12,
      title: '转账',
      amount: 1000,
      createdAt: '2025-04-21'
    }
  ]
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
                if (selectedDate) {
                  setDate(selectedDate);
                  setShowDatePicker(false);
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
            {validRecords.length > 0 ? (
              validRecords.map((record: any) => (
                <RecordCard key={record.id} record={record} />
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


