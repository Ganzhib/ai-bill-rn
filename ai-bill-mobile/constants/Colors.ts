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

// 柔和舒适的主题色
const tintColorLight = '#6366f1'; // 柔和的靛蓝色
const tintColorDark = '#a5b4fc'; // 柔和的淡紫色

export default {
  light: {
    text: '#1f2937', // 柔和的深灰色，不刺眼
    background: '#f9fafb', // 温暖的浅灰白色背景
    tint: tintColorLight,
    tabIconDefault: '#9ca3af', // 柔和的灰色
    tabIconSelected: tintColorLight,
    // 新增舒适配色
    cardBg: '#ffffff',
    cardBorder: '#e5e7eb',
    income: '#10b981', // 柔和的绿色
    expense: '#ef4444', // 柔和的红色
    chatUserBg: '#6366f1', // 柔和的蓝色
    chatAiBg: '#f3f4f6', // 柔和的浅灰
    inputBg: '#f3f4f6',
    primary: '#6366f1',
    secondary: '#8b5cf6',
  },
  dark: {
    text: '#f3f4f6',
    background: '#111827',
    tint: tintColorDark,
    tabIconDefault: '#6b7280',
    tabIconSelected: tintColorDark,
    cardBg: '#1f2937',
    cardBorder: '#374151',
    income: '#34d399',
    expense: '#f87171',
    chatUserBg: '#6366f1',
    chatAiBg: '#374151',
    inputBg: '#374151',
    primary: '#6366f1',
    secondary: '#8b5cf6',
  },
};
