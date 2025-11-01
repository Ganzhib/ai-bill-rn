import React, { useState, useRef, useEffect } from 'react';
import { Text, View, ScrollView, Keyboard, KeyboardAvoidingView } from 'react-native';
import { SafeAreaWrapper } from '@/components/SafeAreaWrapper';
import ChatMessage from '@/components/ChatMessage';
import ChatInputBox from '@/components/ChatInputBox';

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
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  // const scrollViewRef = useRef<ScrollView>(null);
  // const [onLoaded, setOnLoaded] = useState(false);

  // 自动滚动到底部
  // useEffect(() => {
  //   scrollViewRef.current?.scrollToEnd({ animated: true });
  // }, [onLoaded]);

  // 监听键盘显示/隐藏并获取键盘高度
  useEffect(() => {
    const showListener = Keyboard.addListener('keyboardDidShow', (event) => {
      const height = event.endCoordinates?.height ?? 0;
      alert(height);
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

  // 模拟 AI 回复
  const generateAIResponse = (text: string): string => {
    const msg = text.toLowerCase();
    const responses: Record<string, string> = {
      bill: '关于账单管理，我可以帮你：\n1. 记录收入和支出\n2. 查看账单统计\n3. 分析消费趋势\n\n有什么具体问题吗？',
      hello: '你好！很高兴为你服务。我可以帮助你管理账单、分析消费，或者回答其他问题。',
      help: '我可以帮助你：\n• 记录和管理账单\n• 分析收入和支出\n• 提供理财建议\n• 回答相关问题\n\n请告诉我你需要什么帮助？',
      stats: '账单统计功能正在开发中。你可以查看首页的详细记录来了解当前的收入和支出情况。',
    };
    if (msg.includes('账单') || msg.includes('支出') || msg.includes('收入')) return responses.bill;
    if (msg.includes('你好') || msg.includes('hello')) return responses.hello;
    if (msg.includes('帮助') || msg.includes('help')) return responses.help;
    if (msg.includes('统计') || msg.includes('总计')) return responses.stats;
    return '我理解你的问题。目前我可以帮助你管理账单和回答相关问题。请告诉我更具体的信息，我会尽力帮助你。';
  };

  const createMessage = (text: string, isUser: boolean): Message => ({
    id: Date.now().toString(),
    text,
    isUser,
    timestamp: new Date(),
  });

  const handleSend = () => {
    const text = inputText.trim();
    if (!text) return;
    // setOnLoaded(true);
    setMessages(prev => [...prev, createMessage(text, true)]);
    setInputText('');
    Keyboard.dismiss();
    setTimeout(() => {
      setMessages(prev => [...prev, createMessage(generateAIResponse(text), false)]);
    }, 800);
  };

  return (
    <SafeAreaWrapper className='flex-1 bg-white'>
      <KeyboardAvoidingView
        behavior='height'
        style={{ flex: 1 }}
      >
        <View className='flex-1'>
          {/* 标题栏 */}
          <View className='px-4 py-3'>
            <Text className='text-gray-800 text-xl font-bold'>记账小能手</Text>
          </View>

          {/* 消息列表 */}
          <ScrollView
            // ref={scrollViewRef}
            style={{ flex: 1 }}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ 
              padding: 16, 
              paddingBottom: keyboardHeight > 0 ? keyboardHeight + 20 : 20,
            }}
            keyboardShouldPersistTaps='handled'
          >
            {messages.map((message) => (
              <ChatMessage key={message.id} message={message} />
            ))}
          </ScrollView>

          {/* 输入区域 */}
          <ChatInputBox
            value={inputText}
            onChangeText={setInputText}
            onSend={handleSend}
            keyboardHeight={keyboardHeight}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaWrapper>
  );
}
