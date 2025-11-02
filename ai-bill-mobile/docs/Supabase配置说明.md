# Supabase 配置说明

## 概述

本项目使用 Supabase 作为后端服务，需要配置 Supabase 的 URL 和 API Key。

## 配置位置

配置文件位于：`ai-bill-mobile/lib/supabase.js`

```javascript
const supabaseUrl = 'https://your-project-id.supabase.co'
const supabaseAnonKey = 'your-anon-key-here'
```

## 如何获取 Supabase 配置信息

### 方法一：通过 Supabase 控制台（推荐）

1. **登录 Supabase**
   - 访问：https://supabase.com/dashboard
   - 登录你的账户

2. **选择项目**
   - 在项目列表中选择你的项目
   - 如果没有项目，需要先创建一个新项目

3. **进入项目设置**
   - 在左侧菜单栏中，点击 **Settings**（设置）
   - 选择 **API** 选项

4. **查看配置信息**
   - **Project URL**：在 "Project URL" 区域可以找到
     - 格式：`https://your-project-id.supabase.co`
     - 这就是 `supabaseUrl` 的值
   
   - **API Keys**：在 "Project API keys" 区域可以找到
     - 找到 **anon** 或 **public** 的 key
     - 这就是 `supabaseAnonKey` 的值
     - ⚠️ **注意**：不要使用 `service_role` key，这个 key 权限太高，应该只在服务端使用

### 方法二：通过项目概览页面

1. 在项目的 Dashboard（概览）首页
2. 右侧面板通常会显示 API 配置信息
3. 可以直接复制 URL 和 Key

## 配置示例

```javascript
// ai-bill-mobile/lib/supabase.js
import AsyncStorage from '@react-native-async-storage/async-storage'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://hqbnotdurmrarklruitv.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhxYm5vdGR1cm1yYXJrbHJ1aXR2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE0MDcwODQsImV4cCI6MjA3Njk4MzA4NH0.QS0AeS-kTTr8o3EJs3hSi1LwA2usQXstPfH_ODs5a-4'

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
})
```

## 安全注意事项

### ✅ Anon Key（匿名密钥）
- **可以暴露在前端代码中**
- Supabase 通过 Row Level Security (RLS) 策略来保护数据
- 只要配置了正确的 RLS 策略，前端暴露这个 key 是安全的

### ❌ Service Role Key（服务角色密钥）
- **绝对不能暴露在前端代码中**
- 拥有绕过所有 RLS 策略的权限
- 只能在后端服务中使用
- 如果不慎泄露，应立即在 Supabase 控制台重置

## 环境变量配置（推荐方式，已默认启用）

为了更好的安全和配置管理，项目已经默认使用环境变量方式。**敏感信息不再硬编码在代码中**。

### 1. 创建 `.env` 文件

在 `ai-bill-mobile` 目录下创建 `.env` 文件（如果不存在）：

```env
# Supabase 配置
# 从 Supabase 控制台获取：Settings -> API
EXPO_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### 2. 复制示例文件

项目已包含 `.env.example` 示例文件，你可以：

```bash
cd ai-bill-mobile
cp .env.example .env
```

然后编辑 `.env` 文件，填入你的实际配置信息。

### 3. 配置文件说明

- **`.env`**：包含实际配置（**已添加到 .gitignore，不会被提交到 Git**）
- **`.env.example`**：示例文件（可以提交到 Git，供其他开发者参考）

### 4. 代码已配置

`lib/supabase.js` 已经配置为从环境变量读取：

```javascript
import AsyncStorage from '@react-native-async-storage/async-storage'
import { createClient } from '@supabase/supabase-js'

// 从环境变量读取配置（使用 EXPO_PUBLIC_ 前缀以便在客户端访问）
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || ''
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || ''

// 验证配置是否存在
if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    '缺少 Supabase 配置！请检查环境变量 EXPO_PUBLIC_SUPABASE_URL 和 EXPO_PUBLIC_SUPABASE_ANON_KEY'
  )
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
})
```

### 5. 重要提示

- ✅ **`.env` 文件已自动添加到 `.gitignore`**，不会提交到版本控制
- ✅ 使用 `EXPO_PUBLIC_` 前缀的环境变量可以在客户端代码中访问
- ✅ 如果环境变量未设置，应用启动时会抛出错误提示
- ✅ 修改 `.env` 文件后，需要**重启 Expo 开发服务器**才能生效

## 常见问题

### Q: 找不到 API Keys？
A: 确保你选择了正确的项目，并且有该项目的访问权限。如果还是没有，检查你的账户权限。

### Q: Anon Key 和 Service Role Key 有什么区别？
A: 
- **Anon Key**：用于前端，受 RLS 策略限制，是安全的
- **Service Role Key**：用于后端，可以绕过所有安全策略，必须保密

### Q: 配置后无法连接？
A: 
1. 检查 URL 和 Key 是否正确（注意不要有多余的空格）
2. 检查网络连接
3. 检查 Supabase 项目是否正常运行
4. 查看浏览器控制台的错误信息

## 相关链接

- Supabase 官方文档：https://supabase.com/docs
- Supabase Dashboard：https://supabase.com/dashboard
- API 配置文档：https://supabase.com/docs/guides/api

