
import { useState} from 'react';
import {  Text, View, Pressable } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { SafeAreaWrapper } from '@/components/SafeAreaWrapper';

export default function HomeScreen() {
  const [date, setDate] = useState(new Date());
  const [show, setShowDatePicker] = useState(false);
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
      <View className='flex-row justify-between items-center bg-cyan-300'> 
              收入和支出
      </View>
      {/* 详细记录 */}
      <View className='flex-row justify-between items-center bg-cyan-300'> 
          详细记录
      </View>
      </View>
    </SafeAreaWrapper>
  );
}


