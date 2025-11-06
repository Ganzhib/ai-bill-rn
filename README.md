# 小账兜

一个基于 React Native 和 Express 的全栈智能账单管理系统，通过 AI 对话助手帮助用户轻松记录和管理账单。

> 从零开始做的一个移动端项目， 具备全端视角，功能虽然简单， 但是麻雀虽小 , 五脏俱全 , 主要涉及
>
> - 移动端
> - 后端
> - 阿里云部署后端
> - 打包apk (主要测试安卓端，只有windows电脑的缘故😂)

![1762244765054](image/README/1762244765054.png)


## 使用


- 安卓环境 、使用浏览器扫描可以下载apk (测试版本)文件 ， 然后可以进行安装


![1762434418536](image/README/1762434418536.png)


## ✨ 项目简介

**小账兜**是一个创新的账单管理应用，用户可以通过自然语言与 AI 对话来记录账单，系统会自动解析并保存账单信息。项目采用前后端分离架构，移动端使用 Expo + React Native 开发，后端使用 Express + TypeScript 实现。

### 核心功能

- 🤖 **AI 智能记账**：通过自然语言对话，AI 助手自动识别账单信息（金额、标题、日期）并创建记录
- 📊 **账单管理**：查看每日收入/支出统计和详细记录列表
- 📅 **日期筛选**：支持按日期查看历史账单记录
- 🔐 **用户认证**：基于 Supabase 的安全身份认证系统
- 📱 **跨平台**：支持 iOS、Android 和 Web 平台

## 项目展示

> 展示打包成apk后在安卓端的样子

### 登录/注册

![1762245182919](image/README/1762245182919.png)![1762250914944](image/README/1762250914944.png)

### AI记账

![1762244313147](image/README/1762244313147.png)![1762244367739](image/README/1762244367739.png)

### 支出详情

![1762244202427](image/README/1762244202427.png)![1762244221343](image/README/1762244221343.png)

## 🏗 项目架构

```
ai-bill-rn/
├── ai-bill-mobile/          # 移动端应用（Expo + React Native）
│   ├── app/                 # Expo Router 路由页面
│   ├── components/          # 可复用组件
│   ├── contexts/            # React Context（认证状态）
│   ├── utils/               # 工具函数（API 请求）
│   └── lib/                 # 第三方库配置（Supabase）
│
├── ai-bill-backend/         # 后端服务（Express + TypeScript）
│   ├── src/                 # 源代码
│   │   ├── chatRoute.ts     # AI 聊天路由
│   │   ├── recordRoute.ts   # 账单记录路由
│   │   ├── auth.middleware.ts # JWT 认证中间件
│   │   ├── db/              # 数据库操作（Drizzle ORM）
│   │   └── swagger.ts       # API 文档配置
│   ├── database.sql         # 数据库初始化脚本
│   └── ecosystem.config.js  # PM2 配置
│
└── README.md                # 项目主文档
```

### 技术架构流程

1. **用户认证**：移动端通过 Supabase Authentication 登录，获取 JWT Token
2. **AI 对话**：用户发送自然语言消息 → 后端 DeepSeek AI 解析 → 返回账单记录
3. **数据存储**：账单记录保存在 PostgreSQL 数据库中
4. **数据查询**：移动端通过 API 查询指定日期的账单记录

## 🛠 技术栈

### 移动端（ai-bill-mobile）

- **框架**：Expo 54 + React Native 0.81.5
- **路由**：Expo Router（文件系统路由）
- **语言**：TypeScript
- **样式**：NativeWind (Tailwind CSS for React Native)
- **认证**：Supabase Authentication
- **状态管理**：React Context API

### 后端（ai-bill-backend）

- **运行时**：Node.js + TypeScript
- **框架**：Express 5.x
- **AI SDK**：@ai-sdk/deepseek (DeepSeek AI)
- **数据库**：PostgreSQL + Drizzle ORM
- **认证**：Supabase JWT
- **API 文档**：Swagger UI
- **进程管理**：PM2

## 📋 前置要求

### 通用要求

- Node.js >= 18.0.0
- npm 或 yarn
- Git

### 移动端开发

- Expo CLI（通过 `npm install -g expo-cli` 安装）
- iOS 开发需要 Xcode（仅 macOS）
- Android 开发需要 Android Studio

### 后端开发

- PostgreSQL >= 12.0
- Supabase 账户（用于 JWT Secret 配置）
- DeepSeek API 密钥

## 🚀 快速开始

### 1. 克隆项目

```bash
git clone <repository-url>
cd ai-bill-rn
```

### 2. 后端设置

#### 2.1 安装依赖

```bash
cd ai-bill-backend
npm install
```

#### 2.2 配置环境变量

创建 `ai-bill-backend/.env` 文件：

```env
# 服务器配置
PORT=8000
NODE_ENV=development

# 数据库配置
DATABASE_URL=postgresql://username:password@localhost:5432/database_name

# AI 配置
DEEPSEEK_API_KEY=your_deepseek_api_key

# Supabase 认证配置
SUPABASE_JWT_SECRET=your_supabase_jwt_secret
```

#### 2.3 初始化数据库

```bash
# 使用 psql 执行 SQL 脚本
psql -U username -d database_name -f database.sql
```

#### 2.4 启动后端服务

```bash
# 开发模式
npm run dev

# 或构建后运行
npm run build
npm start
```

后端服务将在 `http://localhost:8000` 启动。

访问 `http://localhost:8000/api-docs` 查看 Swagger API 文档。

### 3. 移动端设置

#### 3.1 安装依赖

```bash
cd ai-bill-mobile
npx expo install
```

#### 3.2 配置环境变量

创建 `ai-bill-mobile/.env` 文件：

```env
EXPO_PUBLIC_API_BASE_URL=http://localhost:8000
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

**注意**：在 Expo 中，客户端环境变量必须以 `EXPO_PUBLIC_` 开头才能在前端访问。

#### 3.3 启动移动端

```bash
# 启动开发服务器
npm run dev

# 或指定平台
npm run android    # Android
npm run ios        # iOS
npm run web        # Web
```

使用 Expo Go 应用扫描二维码，或在模拟器/设备上运行。

## 🔧 开发指南

### 移动端开发

#### 添加依赖

**重要**：对于 Expo 项目，始终使用 `npx expo install` 而不是 `npm install`，以确保安装与当前 Expo SDK 版本兼容的依赖。

```bash
npx expo install <package-name>
npx expo-doctor  # 验证兼容性
```

#### API 集成

API 请求封装在 `utils/api.ts` 中：

- `sendChatMessage()` - 发送聊天消息到后端
- `getRecords()` - 获取用户账单记录

所有 API 请求都会自动：

- 从 Supabase Session 获取认证 Token
- 处理 Token 刷新
- 统一的错误处理

### 后端开发

#### 运行脚本

```bash
npm run dev      # 开发模式（nodemon）
npm run build    # 构建项目
npm start        # 运行生产版本
```

#### PM2 进程管理

```bash
npm run pm2:start    # 启动服务
npm run pm2:restart  # 重启服务
npm run pm2:stop     # 停止服务
npm run pm2:logs     # 查看日志
```

#### 数据库迁移

```bash
# 生成迁移文件
npx drizzle-kit generate

# 应用迁移
npx drizzle-kit push
```

## 📚 详细文档

### 移动端文档

- [Supabase 配置说明](./ai-bill-mobile/docs/Supabase配置说明.md) - 如何获取和配置 Supabase URL 和 API Key
- [Supabase 架构原理](./ai-bill-mobile/docs/Supabase架构原理.md) - Supabase 在移动应用中的工作原理和架构
- [认证系统配置说明](./ai-bill-mobile/docs/认证系统配置说明.md) - 认证系统的完整配置指南
- [Token 刷新机制说明](./ai-bill-mobile/docs/Token刷新机制说明.md) - Token 自动刷新的工作原理
- [APK 打包方式](./ai-bill-mobile/docs/apk打包方式.md) - Android APK 打包指南
- [依赖版本兼容问题](./ai-bill-mobile/docs/依赖的版本兼容问题.md) - Expo 依赖管理注意事项

### 后端文档

- [Swagger UI 测试](./ai-bill-backend/docs/SwaggerUI测试.md) - API 测试方法
- [部署文档](./ai-bill-backend/docs/部署文档/DEPLOY.md) - 生产环境部署指南
- [Supabase JWT Secret 配置](./ai-bill-backend/docs/配置SUPABASE_JWT_SECRET.md) - JWT Secret 获取和配置方法

## 🌐 API 端点

### 基础信息

- **基础 URL**：`http://localhost:8000`
- **API 文档**：`http://localhost:8000/api-docs`
- **认证方式**：Bearer Token (Supabase JWT)

### 主要端点

#### POST `/chat`

发送聊天消息，AI 自动解析账单信息。

**请求示例**：

```json
{
  "messages": [
    {
      "role": "user",
      "content": "今天午餐花了50元"
    }
  ]
}
```

**响应示例**：

```json
{
  "text": "已记录您的午餐支出50元",
  "records": {
    "amount": -50,
    "title": "午餐",
    "date": "2024-01-15"
  }
}
```

#### POST `/records`

获取指定日期的账单记录列表。

**请求示例**：

```json
{
  "date": "2024-01-15"
}
```

详细 API 文档请访问 `http://localhost:8000/api-docs`。

## 🗄️ 数据库设计

### records 表

| 字段       | 类型         | 说明                     |
| ---------- | ------------ | ------------------------ |
| id         | SERIAL       | 主键                     |
| user_id    | VARCHAR(255) | 用户 ID（Supabase UUID） |
| amount     | INTEGER      | 金额（以分为单位存储）   |
| title      | VARCHAR(255) | 账单标题                 |
| date       | TIMESTAMP    | 账单日期                 |
| created_at | TIMESTAMP    | 创建时间                 |

**索引**：

- `idx_records_user_id` - 用户 ID 索引
- `idx_records_date` - 日期索引
- `idx_records_user_date` - 用户 ID + 日期复合索引

## 🐛 常见问题

### 移动端

#### 依赖版本冲突

```bash
npx expo install --check  # 检查兼容性
npx expo install --fix    # 自动修复
npx expo-doctor           # 验证修复结果
```

#### 网络请求失败

1. 确认后端服务正在运行
2. 检查 `EXPO_PUBLIC_API_BASE_URL` 环境变量配置
3. 确认 Supabase 配置正确

### 后端

#### 数据库连接失败

1. 检查 `DATABASE_URL` 环境变量
2. 确认 PostgreSQL 服务正在运行
3. 验证数据库用户权限

#### JWT 验证失败

1. 从 Supabase Dashboard 获取正确的 JWT Secret
2. 确保 `.env` 文件中的 `SUPABASE_JWT_SECRET` 配置正确

#### AI 解析失败

1. 检查 DeepSeek API 密钥是否有效
2. 确认 API 配额是否充足

## 📖 参考资源

### 技术文档

- [React Native 中文官网](https://reactnative.cn/docs/getting-started)
- [Expo 官方文档](https://docs.expo.dev/)
- [NativeWind 文档](https://www.nativewind.dev/docs/getting-started/installation)
- [Drizzle ORM 文档](https://orm.drizzle.team/)
- [Supabase 文档](https://supabase.com/docs)

### 开发规范

- [Git 提交规范](https://zhuanlan.zhihu.com/p/1954959011012122208)
- [TypeScript 集成到项目](https://zhuanlan.zhihu.com/p/700741452)
- [Drizzle 如何连接 Supabase](https://supabase.com/docs/guides/database/drizzle)

## 📄 许可证

ISC License

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📝 更新日志

### v1.0.0

- 初始版本发布
- AI 智能账单解析功能
- Supabase 认证集成
- 移动端和后端完整实现
- Swagger API 文档
- PM2 部署配置

---

**注意**：本项目使用沙盒环境进行开发，生产环境部署前请确保所有配置和安全设置正确。
