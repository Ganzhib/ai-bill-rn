import React from 'react';
import { View, TextInput, Pressable, Text, Keyboard } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface ChatInputBoxProps {
  value: string;
  onChangeText: (text: string) => void;
  onSend: () => void;
  placeholder?: string;
}

const ChatInputBox: React.FC<ChatInputBoxProps> = ({
  value,
  onChangeText,
  onSend,
  placeholder = '输入消息...',
}) => {
  const insets = useSafeAreaInsets();

  return (
    <View
      className='border-t border-gray-200 bg-white'
      style={{
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: Math.max(insets.bottom, 12),
      }}
    >
      <View className='flex-row items-center gap-2'>
        <TextInput
          className='flex-1 bg-gray-100 rounded-full px-4 py-3 text-gray-800'
          placeholder={placeholder}
          placeholderTextColor='#9CA3AF'
          value={value}
          onChangeText={onChangeText}
          multiline
          maxLength={500}
          onSubmitEditing={onSend}
          style={{
            fontSize: 16,
            minHeight: 48,
            maxHeight: 120,
          }}
          blurOnSubmit={false}
        />
        <Pressable
          onPress={onSend}
          disabled={!value.trim()}
          className={`rounded-full px-5 py-3 justify-center ${!value.trim() ? 'bg-gray-300' : 'bg-blue-500'}`}
          style={{ minHeight: 48 }}
        >
          <Text className='text-white font-semibold'>发送</Text>
        </Pressable>
      </View>
    </View>
  );
};

export default ChatInputBox;
