// API 配置
const API_BASE_URL = __DEV__ 
  ? 'http://localhost:8000'  // 开发环境：本地调试使用 localhost
  : 'http://localhost:8000'; // 生产环境：需要替换为实际服务器地址

// 对于真机调试，需要将 localhost 替换为实际电脑的 IP 地址
// 例如：'http://192.168.1.100:8000'

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface ChatRequest {
  messages: ChatMessage[];
  user_id: string;
}

interface ChatResponse {
  text: string;
  records: {
    amount: number;
    title: string;
    date: string;
  } | null;
}

/**
 * 发送聊天消息到 API
 */
export async function sendChatMessage(
  messages: ChatMessage[],
  userId: string = 'default_user'
): Promise<ChatResponse> {
  try {
    const requestBody: ChatRequest = {
      messages,
      user_id: userId,
    };

    const response = await fetch(`${API_BASE_URL}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('未授权访问，请检查用户身份');
      }
      throw new Error(`请求失败: ${response.status} ${response.statusText}`);
    }

    const data: ChatResponse = await response.json();
    return data;
  } catch (error) {
    if (error instanceof TypeError && error.message.includes('Network request failed')) {
      throw new Error('网络连接失败，请检查服务器是否运行或网络连接');
    }
    throw error;
  }
}

