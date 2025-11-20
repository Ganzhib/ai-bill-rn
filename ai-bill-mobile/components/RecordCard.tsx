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

import { Text, View } from 'react-native';

type Record = {
    id: number
    title?: string
    amount?: number
    createdAt?: string 
}

const RecordCard = ({record}: {record: Record}) => {
  const title = record.title || '未命名';
  const amount = record.amount ?? 0;
  
  return (
    <View className='bg-white rounded-xl p-4 mt-2 shadow-sm border border-[#e5e7eb]'>
      <View className='flex-row justify-between items-center'>
        <View className='flex-1 mr-3'>
          <Text 
            className='text-lg font-semibold text-[#1f2937]'
            numberOfLines={2}
            ellipsizeMode='tail'
            style={{ minHeight: 24 }}
          >
            {title}
          </Text>
        </View>
        <Text 
          className={`text-xl font-bold ${amount > 0 ? 'text-[#10b981]' : amount < 0 ? 'text-[#ef4444]' : 'text-[#6b7280]'}`}
          style={{ flexShrink: 0 }}
        >
          {amount > 0 ? '+' : ''}{amount.toFixed(2)}
        </Text>
      </View>
    </View>
  );
};


export default RecordCard;