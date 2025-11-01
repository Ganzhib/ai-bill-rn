import React, { useState, useRef, useEffect } from 'react';
import { Text, View, ScrollView, TextInput, Pressable, Keyboard, Platform, KeyboardAvoidingView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SafeAreaWrapper } from '@/components/SafeAreaWrapper';
import ChatMessage from '@/components/ChatMessage';

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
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
  const scrollViewRef = useRef<ScrollView>(null);
  const bottomPadding = useSafeAreaInsets().bottom;

  // 模拟 AI 回复
  const generateAIResponse = (userMessage: string): string => {
    const lowerMessage = userMessage.toLowerCase();
    
    if (lowerMessage.includes('账单') || lowerMessage.includes('支出') || lowerMessage.includes('收入')) {
      return '关于账单管理，我可以帮你：\n1. 记录收入和支出\n2. 查看账单统计\n3. 分析消费趋势\n\n有什么具体问题吗？';
    }
    if (lowerMessage.includes('你好') || lowerMessage.includes('hello')) {
      return '你好！很高兴为你服务。我可以帮助你管理账单、分析消费，或者回答其他问题。';
    }
    if (lowerMessage.includes('帮助') || lowerMessage.includes('help')) {
      return '我可以帮助你：\n• 记录和管理账单\n• 分析收入和支出\n• 提供理财建议\n• 回答相关问题\n\n请告诉我你需要什么帮助？';
    }
    if (lowerMessage.includes('统计') || lowerMessage.includes('总计')) {
      return '账单统计功能正在开发中。你可以查看首页的详细记录来了解当前的收入和支出情况。';
    }
    
    // 默认回复
    return '我理解你的问题。目前我可以帮助你管理账单和回答相关问题。请告诉我更具体的信息，我会尽力帮助你。';
  };

  const handleSend = () => {
    if (inputText.trim() === '') return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText.trim(),
      isUser: true,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText('');
    Keyboard.dismiss();

    // 模拟 AI 延迟回复
    setTimeout(() => {
      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: generateAIResponse(userMessage.text),
        isUser: false,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiResponse]);
    }, 800);
  };

  // 自动滚动到底部
  useEffect(() => {
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [messages]);

  // 监听键盘显示，自动滚动到底部
  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      () => {
        setTimeout(() => {
          scrollViewRef.current?.scrollToEnd({ animated: true });
        }, 100);
      }
    );

    return () => {
      keyboardDidShowListener.remove();
    };
  }, []);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
    >
      <SafeAreaWrapper className='flex-1 bg-white'>
        <View className='flex-1'>
          {/* 标题栏 */}
          <View className='px-4 py-3'>
            <Text className='text-gray-800 text-xl font-bold'>记账小能手</Text>
          </View>

          {/* 消息列表 */}
          <ScrollView
            ref={scrollViewRef}
            style={{ flex: 1 }}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ padding: 16, paddingBottom: 20 }}
            keyboardShouldPersistTaps='handled'
          >
            {messages.map((message) => (
              <ChatMessage key={message.id} message={message} />
            ))}
          </ScrollView>

          {/* 输入区域 - 固定在底部 */}
          <View 
            className='border-t border-gray-200 bg-white'
            style={{ 
              paddingHorizontal: 16,
              paddingTop: 12,
              paddingBottom: bottomPadding,
              position: 'relative',
              zIndex: 10,
            }}
          >
            <View className='flex-row items-center gap-2'>
              <TextInput
                className='flex-1 bg-gray-100 rounded-full px-4 py-3 text-gray-800'
                placeholder='输入消息...'
                placeholderTextColor='#9CA3AF'
                value={inputText}
                onChangeText={setInputText}
                multiline
                maxLength={500}
                onSubmitEditing={handleSend}
                style={{ 
                  fontSize: 16, 
                  minHeight: 48,
                  maxHeight: 120,
                }}
                blurOnSubmit={false}
              />
              <Pressable
                onPress={handleSend}
                disabled={inputText.trim() === ''}
                className={`rounded-full px-5 py-3 justify-center ${
                  inputText.trim() === ''
                    ? 'bg-gray-300'
                    : 'bg-blue-500'
                }`}
                style={{ minHeight: 48 }}
              >
                <Text className='text-white font-semibold'>发送</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </SafeAreaWrapper>
    </KeyboardAvoidingView>
  );
}
