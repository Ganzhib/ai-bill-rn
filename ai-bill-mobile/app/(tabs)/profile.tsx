
import React from 'react';
import { Text, View } from 'react-native';
import { SafeAreaWrapper } from '@/components/SafeAreaWrapper';

export default function ProfileScreen() {
  return (
    <SafeAreaWrapper className='flex-1'>
      <View className='flex gap-4 mx-4'>
        <Text className='text-2xl font-bold'>Profile</Text>
      </View>
    </SafeAreaWrapper>
  );
}


