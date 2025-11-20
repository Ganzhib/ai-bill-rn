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

import React, { useState, useRef, useEffect } from 'react';
import { Text, View, ScrollView, Keyboard, KeyboardAvoidingView, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaWrapper } from '@/components/SafeAreaWrapper';
import ChatMessage from '@/components/ChatMessage';
import ChatInputBox from '@/components/ChatInputBox';
import RecordCard from '@/components/RecordCard';
import { sendChatMessage } from '@/utils/api';

interface BillRecord {
  amount: number;
  title: string;
  date: string;
}

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
  records?: BillRecord | null;
}

export default function ExploreScreen() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: '你好！我是 AI 助手，可以帮助你管理账单和回答相关问题。',
      isUser: false,
      timestamp: new Date(),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);

  // 自动滚动到底部
  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

  // 监听键盘显示/隐藏并获取键盘高度
  useEffect(() => {
    const showListener = Keyboard.addListener('keyboardDidShow', (event) => {
      const height = event.endCoordinates?.height ?? 0;
      setKeyboardHeight(height);
    });
    
    const hideListener = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardHeight(0);
    });

    return () => {
      showListener.remove();
      hideListener.remove();
    };
  }, []);

  const createMessage = (text: string, isUser: boolean, records?: BillRecord | null): Message => ({
    id: Date.now().toString(),
    text,
    isUser,
    timestamp: new Date(),
    records: records || null,
  });

  const handleSend = async () => {
    const text = inputText.trim();
    if (!text || isLoading) return;

    // 添加用户消息
    const userMessage = createMessage(text, true);
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInputText('');
    Keyboard.dismiss();
    setIsLoading(true);

    try {
      // 构建消息历史（包括刚发送的消息）
      // 将更新后的消息列表转换为 API 格式
      const messageHistory: Array<{ role: 'user' | 'assistant'; content: string }> = updatedMessages.map(msg => ({
        role: (msg.isUser ? 'user' : 'assistant') as 'user' | 'assistant',
        content: msg.text,
      }));

      // 调用 API
      const response = await sendChatMessage(messageHistory);


      // 添加 AI 回复，包含文本和记录（如果有）
      const aiMessage = createMessage(response.text, false, response.records);
      setMessages(prev => prev.concat(aiMessage));

      // 如果返回了账单记录，记录日志
      if (response.records) {
        console.log('账单记录已保存:', response.records);
      }
    } catch (error) {
      console.error('发送消息失败:', error);
      const errorMessage = error instanceof Error ? error.message : '发送消息失败，请稍后重试';
      Alert.alert('错误', errorMessage);
      
      // 添加错误提示消息
      const errorMsg = createMessage(`抱歉，发生了错误：${errorMessage}`, false);
      setMessages(prev => prev.concat(errorMsg));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaWrapper className='flex-1 bg-[#f9fafb]'>
      <KeyboardAvoidingView
        behavior='height'
        style={{ flex: 1 }}
      >
        <View className='flex-1'>
          {/* 标题栏 */}
          <View className='px-4 py-3 bg-white border-b border-[#e5e7eb]'>
            <Text className='text-[#1f2937] text-xl font-bold'>记账小能手</Text>
          </View>

          {/* 消息列表 */}
          <ScrollView
            ref={scrollViewRef}
            style={{ flex: 1 }}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ 
              padding: 16, 
              paddingBottom: keyboardHeight > 0 ? keyboardHeight + 20 : 20,
            }}
            keyboardShouldPersistTaps='handled'
          >
            {messages.map((message) => {
              // 如果是 AI 消息且包含记录
              const hasRecords = !message.isUser && message.records;
              const hasText = message.text && message.text.trim().length > 0;
              
              return (
                <View key={message.id}>
                  {/* 如果有文本内容，显示文本消息 */}
                  {hasText && <ChatMessage message={message} />}
                  
                  {/* 如果有账单记录，显示记录卡片 */}
                  {hasRecords && (
                    <View className='flex-row justify-start mb-4'>
                      <View className='max-w-[75%]'>
                        <RecordCard 
                          record={{
                            id: parseInt(message.id) || Date.now(),
                            title: message.records?.title || '未命名',
                            amount: message.records?.amount || 0,
                            createdAt: message.records?.date || new Date().toISOString(),
                          }} 
                        />
                      </View>
                    </View>
                  )}
                </View>
              );
            })}
            {isLoading && (
              <View className='flex-row justify-start mb-4'>
                <View className='bg-white rounded-2xl px-4 py-3 max-w-[80%] border border-[#e5e7eb] shadow-sm'>
                  <ActivityIndicator size="small" color="#6366f1" />
                  <Text className='text-[#6b7280] text-sm mt-2'>AI 正在思考...</Text>
                </View>
              </View>
            )}
          </ScrollView>

          {/* 输入区域 */}
          <ChatInputBox
            value={inputText}
            onChangeText={setInputText}
            onSend={handleSend}
            keyboardHeight={keyboardHeight}
            disabled={isLoading}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaWrapper>
  );
}
