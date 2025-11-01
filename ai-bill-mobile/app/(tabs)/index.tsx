
import { useState} from 'react';
import {  Text, View, Pressable, ScrollView } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { SafeAreaWrapper } from '@/components/SafeAreaWrapper';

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
    }
  ]
  return (
    <SafeAreaWrapper className='flex-1'>
      <View className='flex gap-4 mx-4'>
        {/* 日期 */}
        <View className='flex-row justify-between items-center bg-cyan-300'> 
        <Text className='text-1xl font-bold'>{date.toLocaleDateString()}</Text>
        <Pressable onPress = {() => setShowDatePicker(true)}> 
          <Text className = 'text-gray-500'>选择日期</Text>
        </Pressable>
      </View>
      {/* 日期选择器 */}
      {setShowDatePicker && (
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
      <View className='h-1/8 flex flex-row justify-between gap-2'> 
            <View className='flex-1 bg-green-50 rounded-lg p-4 flex items-center justify-center'>
              <Text className='text-1xl font-bold'>收入</Text>
            </View>
            <View className='flex-1 bg-green-50 rounded-lg p-4 flex items-center justify-center'>
              <Text className='text-1xl font-bold'>支出</Text>
            </View>
      </View>
      {/* 详细记录 */}
      <View className='flex-1 bg-gray-100 rounded-lg py-4 gap-2'> 
      <Text className='text-gray-500'>详细记录</Text>
        <ScrollView className='flex-1'>
          {records.map((record: any) => (
            <Text className='text-1xl font-bold'>{record.title}</Text>
          ))}
        </ScrollView>
      </View>
      </View>
    </SafeAreaWrapper>
  );
}


