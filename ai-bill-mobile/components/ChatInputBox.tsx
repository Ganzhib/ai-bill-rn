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

import React from 'react';
import { View, TextInput, Pressable, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface ChatInputBoxProps {
  value: string;
  onChangeText: (text: string) => void;
  onSend: () => void;
  placeholder?: string;
  keyboardHeight?: number;
  disabled?: boolean;
}

const ChatInputBox: React.FC<ChatInputBoxProps> = ({
  value,
  onChangeText,
  onSend,
  placeholder = '输入消息...',
  keyboardHeight = 0,
  disabled = false,
}) => {
  const insets = useSafeAreaInsets();
  // 底部导航栏高度约 60-64px
  const tabBarHeight = 60;
  
  // 计算底部间距：
  // - 键盘显示时：只需要安全区域（键盘会占据底部空间）
  // - 键盘隐藏时：需要安全区域 + 导航栏高度
  const bottomPadding = keyboardHeight > 0
    ? Math.max(insets.bottom, 12)  // 键盘显示时，只考虑安全区域
    : Math.max(insets.bottom + tabBarHeight, 12);  // 键盘隐藏时，恢复完整间距

  return (
    <View
      className='border-t border-[#e5e7eb] bg-white'
      style={{
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: bottomPadding,
        elevation: 4,
      }}
    >
      <View className='flex-row items-center gap-2'>
        <TextInput
          className='flex-1 bg-[#f3f4f6] rounded-full px-4 py-3 text-[#1f2937] border border-[#e5e7eb]'
          placeholder={placeholder}
          placeholderTextColor='#9CA3AF'
          value={value}
          onChangeText={onChangeText}
          multiline
          maxLength={500}
          onSubmitEditing={onSend}
          editable={!disabled}
          style={{
            fontSize: 16,
            minHeight: 48,
            maxHeight: 120,
            opacity: disabled ? 0.6 : 1,
          }}
          blurOnSubmit={false}
        />
        <Pressable
          onPress={onSend}
          disabled={!value.trim() || disabled}
          className={`rounded-full px-5 py-3 justify-center shadow-sm ${
            !value.trim() || disabled 
              ? 'bg-[#d1d5db]' 
              : 'bg-[#6366f1]'
          }`}
          style={{ minHeight: 48 }}
        >
          <Text className='text-white font-semibold'>发送</Text>
        </Pressable>
      </View>
    </View>
  );
};

export default ChatInputBox;
