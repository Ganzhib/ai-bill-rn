
import React from 'react';
import { Text, View } from 'react-native';
import { SafeAreaWrapper } from '@/components/SafeAreaWrapper';

export default function ExloreScreen() {
  return (
    <SafeAreaWrapper className='flex-1'>
      <View className='flex gap-4 mx-4'>
        <Text className='text-2xl font-bold'>Explore</Text>
      </View>
    </SafeAreaWrapper>
  );
}


