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

import React, { useRef, useEffect } from 'react';
import { Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';

interface DatePickerProps {
  value: Date;
  onChange: (date: Date) => void;
  display?: 'default' | 'inline' | 'spinner';
  show?: boolean;
}

// 跨平台日期选择器组件
// Web 端：使用 HTML5 date input
// React Native 端：使用 @react-native-community/datetimepicker
export function DatePicker({ value, onChange, display = 'inline', show = false }: DatePickerProps) {
  // Web 端：使用 HTML5 date input
  if (Platform.OS === 'web') {
    const formatDateForInput = (date: Date): string => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    const parseDateFromInput = (dateString: string): Date => {
      const date = new Date(dateString + 'T00:00:00');
      return isNaN(date.getTime()) ? new Date() : date;
    };

    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
      if (show && inputRef.current) {
        // 优先使用 showPicker API（现代浏览器支持）
        if (typeof inputRef.current.showPicker === 'function') {
          inputRef.current.showPicker();
        } else {
          // 降级方案：触发点击
          inputRef.current.click();
        }
      }
    }, [show]);

    // Web 端：始终渲染隐藏的 input，通过 show 状态控制触发
    return (
      <input
        ref={inputRef}
        type="date"
        value={formatDateForInput(value)}
        onChange={(e) => {
          const selectedDate = parseDateFromInput(e.target.value);
          onChange(selectedDate);
        }}
        style={{
          position: 'absolute',
          opacity: 0,
          width: '1px',
          height: '1px',
          border: 'none',
          padding: 0,
          margin: 0,
          pointerEvents: show ? 'auto' : 'none',
        }}
      />
    );
  }

  // React Native 端：保持原有实现，使用原生日期选择器
  if (!show) {
    return null;
  }

  return (
    <DateTimePicker
      value={value}
      mode="date"
      display={display}
      onChange={(event, selectedDate) => {
        if (selectedDate) {
          onChange(selectedDate);
        }
      }}
    />
  );
}

