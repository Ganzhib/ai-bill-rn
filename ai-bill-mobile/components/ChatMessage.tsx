import React from 'react';
import { Text, View } from 'react-native';

interface ChatMessageProps {
  message: {
    id: string;
    text: string;
    isUser: boolean;
    timestamp: Date;
  };
}

export default function ChatMessage({ message }: ChatMessageProps) {
  return (
    <View className={`flex-row mb-4 ${message.isUser ? 'justify-end' : 'justify-start'}`}>
      <View
        className={`max-w-[75%] rounded-2xl px-4 py-3 shadow-sm ${
          message.isUser
            ? 'bg-[#6366f1] rounded-br-sm'
            : 'bg-white rounded-bl-sm border border-[#e5e7eb]'
        }`}
      >
        <Text
          className={`text-base ${
            message.isUser ? 'text-white' : 'text-[#1f2937]'
          }`}
        >
          {message.text}
        </Text>
        <Text
          className={`text-xs mt-1 ${
            message.isUser ? 'text-[#c7d2fe]' : 'text-[#6b7280]'
          }`}
        >
          {message.timestamp.toLocaleTimeString('zh-CN', {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </Text>
      </View>
    </View>
  );
}

