# AI Bill Mobile

一个基于 Expo 的智能账单管理移动应用，通过 AI 对话助手帮助用户轻松记录和管理账单。

## ✨ 功能特性

- 🤖 **AI 智能记账**：通过自然语言对话，AI 助手自动识别账单信息并创建记录
- 📊 **账单管理**：查看每日收入/支出统计和详细记录列表
- 📅 **日期筛选**：支持按日期查看历史账单记录
- 🔐 **用户认证**：基于 Supabase 的安全身份认证系统
- 📱 **跨平台**：支持 iOS、Android 和 Web 平台

## 🛠 技术栈

- **框架**：Expo 54 + React Native 0.81.5
- **路由**：Expo Router（文件系统路由）
- **语言**：TypeScript
- **样式**：NativeWind (Tailwind CSS for React Native)
- **认证**：Supabase Authentication
- **AI SDK**：@ai-sdk/react
- **状态管理**：React Context API
- **UI 组件**：React Native + Expo 组件

## 📋 前置要求

- Node.js >= 18.0.0
- npm 或 yarn
- Expo CLI（通过 `npm install -g expo-cli` 安装）
- iOS 开发需要 Xcode（仅 macOS）
- Android 开发需要 Android Studio

## 🚀 快速开始

### 1. 安装依赖

```bash
# 安装项目依赖（使用 Expo CLI 确保版本兼容）
npx expo install

# 验证依赖兼容性
npx expo install --check
npx expo-doctor
```

### 2. 环境配置

创建 `.env` 文件（或 `.env.local`）并配置以下环境变量：

```env
EXPO_PUBLIC_API_BASE_URL=http://localhost:8000
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

**注意**：在 Expo 中，客户端环境变量必须以 `EXPO_PUBLIC_` 开头才能在前端访问。

### 3. 启动开发服务器

```bash
# 启动开发服务器
npm run dev

# 或指定平台
npm run android    # Android
npm run ios        # iOS
npm run web        # Web
```

使用 Expo Go 应用扫描二维码，或在模拟器/设备上运行。

## 📁 项目结构

```
ai-bill-mobile/
├── app/                    # Expo Router 路由页面
│   ├── (tabs)/            # 标签页路由
│   │   ├── index.tsx      # 首页（账单列表）
│   │   ├── explore.tsx    # AI 聊天页面
│   │   └── profile.tsx    # 个人中心
│   ├── _layout.tsx        # 根布局
│   └── modal.tsx          # 模态页面
├── components/            # 可复用组件
│   ├── Account.tsx
│   ├── ChatInputBox.tsx
│   ├── ChatMessage.tsx
│   ├── DatePicker.tsx
│   ├── RecordCard.tsx
│   └── SafeAreaWrapper.tsx
├── contexts/              # React Context
│   └── AuthContext.tsx    # 认证上下文
├── hooks/                 # 自定义 Hooks
├── lib/                   # 第三方库配置
│   └── supabase.js        # Supabase 客户端
├── utils/                 # 工具函数
│   ├── api.ts             # API 请求封装
│   └── suppressWarnings.ts
├── constants/             # 常量定义
├── assets/                # 静态资源
└── app.json               # Expo 配置
```

## 🔧 开发指南

### 添加新依赖

**重要**：对于 Expo 项目，始终使用 `npx expo install` 而不是 `npm install`，以确保安装与当前 Expo SDK 版本兼容的依赖。

```bash
# 安装依赖
npx expo install <package-name>

# 验证兼容性
npx expo-doctor
```

### API 集成

API 请求封装在 `utils/api.ts` 中：

- `sendChatMessage()` - 发送聊天消息到后端
- `getRecords()` - 获取用户账单记录

所有 API 请求都会自动：
- 从 Supabase Session 获取认证 Token
- 处理 Token 刷新
- 统一的错误处理

### 路由系统

项目使用 Expo Router 的文件系统路由：

- `app/(tabs)/index.tsx` - `/` 首页
- `app/(tabs)/explore.tsx` - `/explore` AI 聊天
- `app/(tabs)/profile.tsx` - `/profile` 个人中心

### 样式系统

使用 NativeWind（Tailwind CSS）进行样式设计：

```tsx
<View className="flex-1 bg-white p-4">
  <Text className="text-xl font-bold text-gray-800">标题</Text>
</View>
```

## 🔐 认证系统

应用使用 Supabase Authentication 进行用户认证：

- `contexts/AuthContext.tsx` - 提供全局认证状态
- `lib/supabase.js` - Supabase 客户端配置
- 使用 `useAuth()` Hook 访问认证状态

```tsx
import { useAuth } from '@/contexts/AuthContext';

const { user, session, loading } = useAuth();
```

## 🌐 API 配置

应用需要连接后端 API 服务。默认开发环境使用 `http://localhost:8000`。

通过环境变量 `EXPO_PUBLIC_API_BASE_URL` 配置生产环境 API 地址。

### API 端点

- `POST /chat` - AI 聊天接口
- `POST /records` - 获取账单记录

所有请求需要 Bearer Token 认证（从 Supabase Session 获取）。

## 📱 构建应用

### 本地构建

```bash
# 构建 Android APK
eas build --platform android

# 构建 iOS
eas build --platform ios
```

### EAS 配置

项目包含 `eas.json` 配置文件，用于 EAS Build 服务。

## 🐛 常见问题

### 依赖版本冲突

如果遇到依赖版本问题：

```bash
# 检查兼容性
npx expo install --check

# 自动修复
npx expo install --fix

# 验证修复结果
npx expo-doctor
```

### 网络请求失败

1. 确认后端服务正在运行
2. 检查 `EXPO_PUBLIC_API_BASE_URL` 环境变量配置
3. 确认 Supabase 配置正确

### Token 过期

应用会自动刷新过期的认证 Token。如果遇到认证问题，请重新登录。

## 📄 许可证

0BSD License

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📝 更新日志

### v1.0.0
- 初始版本发布
- 基础账单管理功能
- AI 智能记账
- Supabase 认证集成

