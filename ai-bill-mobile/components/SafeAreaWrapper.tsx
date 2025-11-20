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
import { SafeAreaView, Platform, StatusBar, ViewStyle } from 'react-native';

interface SafeAreaWrapperProps {
  children: React.ReactNode;
  style?: ViewStyle;
  className?: string;
}

export function SafeAreaWrapper({ children, style, className }: SafeAreaWrapperProps) {
  return (
    <SafeAreaView
      className={className}
      style={[
        { flex: 1 },
        Platform.OS === 'android' && { paddingTop: StatusBar.currentHeight || 0 },
        style,
      ]}
    >
      {children}
    </SafeAreaView>
  );
}

