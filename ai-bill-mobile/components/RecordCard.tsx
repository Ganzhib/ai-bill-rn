import { Text, View } from 'react-native';

type Record = {
    id: number
    title?: string
    amount?: number
    createdAt?: string 
}

const RecordCard = ({record}: {record: Record}) => {
  // 处理缺失的数据
  const title = record.title || '未命名';
  const amount = record.amount ?? 0;
  
  return (
    <View className='bg-white rounded-xl p-4 mt-3 shadow-sm'>
      <View className='flex-row justify-between items-center'>
        <Text className='text-lg font-semibold text-gray-800 flex-1'>{title}</Text>
        <Text className={`text-xl font-bold ${amount > 0 ? 'text-green-500' : amount < 0 ? 'text-red-500' : 'text-gray-500'}`}>
          {amount.toFixed(2)}
        </Text>
      </View>
    </View>
  );
};


export default RecordCard;