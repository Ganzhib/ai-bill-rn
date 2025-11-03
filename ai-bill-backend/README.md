# AI Bill Backend

AI Bill 智能账单管理系统的后端服务，提供 AI 驱动的账单解析和记录管理功能。

## ✨ 功能特性

- 🤖 **AI 智能解析**：集成 DeepSeek AI，自动从自然语言中提取账单信息（金额、标题、日期）
- 📊 **账单记录管理**：支持创建和查询用户账单记录
- 🔐 **JWT 认证**：基于 Supabase JWT Token 的身份认证中间件
- 📝 **API 文档**：集成 Swagger UI，提供完整的 API 文档
- 🗄️ **PostgreSQL 数据库**：使用 Drizzle ORM 进行数据库操作
- 🚀 **PM2 部署**：支持 PM2 进程管理，适合生产环境

## 🛠 技术栈

- **运行时**：Node.js + TypeScript
- **框架**：Express 5.x
- **AI SDK**：@ai-sdk/deepseek (DeepSeek AI)
- **数据库**：PostgreSQL + Drizzle ORM
- **认证**：Supabase JWT
- **API 文档**：Swagger UI + swagger-jsdoc
- **进程管理**：PM2
- **开发工具**：Nodemon、ts-node-dev

## 📋 前置要求

- Node.js >= 18.0.0
- PostgreSQL >= 12.0
- npm 或 yarn
- Supabase 账户（用于 JWT Secret 配置）

## 🚀 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 环境配置

创建 `.env` 文件并配置以下环境变量：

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

**重要配置说明**：

- `DATABASE_URL`：PostgreSQL 数据库连接字符串
- `DEEPSEEK_API_KEY`：DeepSeek API 密钥（从 [DeepSeek 官网](https://platform.deepseek.com/) 获取）
- `SUPABASE_JWT_SECRET`：Supabase JWT Secret（从 Supabase Dashboard -> Settings -> API -> JWT Secret 获取）

### 3. 初始化数据库

运行数据库初始化脚本：

```bash
# 使用 psql 执行 SQL 脚本
psql -U username -d database_name -f database.sql
```

或手动创建表结构（参考 `database.sql` 文件）。

### 4. 启动开发服务器

```bash
# 开发模式（自动重启）
npm run dev

# 或构建后运行
npm run build
npm start
```

服务器将在 `http://localhost:8000` 启动。

访问 `http://localhost:8000/api-docs` 查看 Swagger API 文档。

## 📁 项目结构

```
ai-bill-backend/
├── src/                      # 源代码目录
│   ├── auth.middleware.ts   # JWT 认证中间件
│   ├── chatRoute.ts         # AI 聊天路由
│   ├── recordRoute.ts       # 账单记录路由
│   ├── swagger.ts           # Swagger 配置
│   ├── db/                  # 数据库相关
│   │   ├── index.ts         # 数据库连接和操作
│   │   └── schema.ts        # Drizzle ORM Schema
│   └── utils/               # 工具函数
│       └── date.ts          # 日期处理工具
├── dist/                    # TypeScript 编译输出
├── docs/                    # 文档目录
│   └── 部署文档/            # 部署相关文档
├── index.ts                 # 应用入口文件
├── database.sql             # 数据库初始化脚本
├── drizzle.config.ts        # Drizzle ORM 配置
├── ecosystem.config.js      # PM2 配置文件
├── tsconfig.json            # TypeScript 配置
└── package.json             # 项目依赖配置
```

## 🔧 开发指南

### 构建项目

```bash
# 编译 TypeScript
npm run build

# 输出文件在 dist/ 目录
```

### 运行脚本

```bash
npm run dev          # 开发模式（nodemon）
npm run build        # 构建项目
npm start            # 运行生产版本
npm run deploy       # 执行部署脚本
```

### PM2 进程管理

```bash
# 启动 PM2 服务
npm run pm2:start

# 重启服务
npm run pm2:restart

# 停止服务
npm run pm2:stop

# 查看日志
npm run pm2:logs
```

### 数据库迁移

项目使用 Drizzle ORM 管理数据库。如需生成迁移：

```bash
# 生成迁移文件（根据 schema.ts）
npx drizzle-kit generate

# 应用迁移
npx drizzle-kit push
```

## 🌐 API 端点

### 基础信息

- **基础 URL**：`http://localhost:8000`
- **API 文档**：`http://localhost:8000/api-docs`
- **认证方式**：Bearer Token (Supabase JWT)

### 主要端点

#### 1. POST `/chat`

发送聊天消息，AI 自动解析账单信息。

**请求头**：
```
Authorization: Bearer <supabase_jwt_token>
Content-Type: application/json
```

**请求体**：
```json
{
  "messages": [
    {
      "role": "user",
      "content": "今天午餐花了50元"
    }
  ],
  "user_id": "user_uuid"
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

#### 2. POST `/records`

获取指定日期的账单记录列表。

**请求头**：
```
Authorization: Bearer <supabase_jwt_token>
Content-Type: application/json
```

**请求体**：
```json
{
  "user_id": "user_uuid",
  "date": "2024-01-15"
}
```

**响应示例**：
```json
[
  {
    "id": 1,
    "user_id": "user_uuid",
    "amount": -50,
    "title": "午餐",
    "date": "2024-01-15",
    "created_at": "2024-01-15T12:00:00Z"
  }
]
```

**金额规则**：
- 正数：收入
- 负数：支出

**日期格式**：`YYYY-MM-DD`

## 🔐 认证机制

### Supabase JWT 验证

所有 API 端点（除根路径和 Swagger 文档外）都需要 Bearer Token 认证。

**Token 获取方式**：
1. 客户端通过 Supabase 认证服务登录
2. 从 Supabase Session 获取 `access_token`
3. 在请求头中携带：`Authorization: Bearer <access_token>`

**认证中间件**：
- 位置：`src/auth.middleware.ts`
- 功能：验证 JWT Token，提取用户信息（user ID、email、role）
- 配置：需要 `SUPABASE_JWT_SECRET` 环境变量

### 用户信息访问

认证成功后，用户信息可通过 `req.user` 访问：

```typescript
const userId = (req as any).user?.id;
const email = (req as any).user?.email;
const role = (req as any).user?.role;
```

## 🗄️ 数据库设计

### records 表

| 字段 | 类型 | 说明 |
|------|------|------|
| id | SERIAL | 主键 |
| user_id | VARCHAR(255) | 用户 ID（Supabase UUID） |
| amount | INTEGER | 金额（以分为单位存储） |
| title | VARCHAR(255) | 账单标题 |
| date | TIMESTAMP | 账单日期 |
| created_at | TIMESTAMP | 创建时间 |

**索引**：
- `idx_records_user_id` - 用户 ID 索引
- `idx_records_date` - 日期索引
- `idx_records_user_date` - 用户 ID + 日期复合索引

## 🤖 AI 集成

### DeepSeek AI

项目使用 DeepSeek AI 进行账单信息解析：

- **模型**：`deepseek-chat`
- **功能**：从自然语言中提取账单信息（金额、标题、日期）
- **返回格式**：JSON 对象或普通文本

**AI Prompt 规则**：
1. 消费/支出：`amount` 为负数
2. 收入：`amount` 为正数
3. 标题：消费项目或收入来源（无法识别时使用 "others"）
4. 日期：能识别则使用识别的日期，否则使用今天（格式：YYYY-MM-DD）

## 📝 API 文档

项目集成了 Swagger UI，访问 `/api-docs` 查看完整的 API 文档。

Swagger 配置位于 `src/swagger.ts`，使用 JSDoc 注释自动生成。

## 🚀 部署

### 生产环境部署

1. **构建项目**：
```bash
npm run build
```

2. **配置环境变量**：
确保生产环境的 `.env` 文件配置正确。

3. **使用 PM2 启动**：
```bash
npm run pm2:start
```

4. **查看日志**：
```bash
npm run pm2:logs
```

### 部署脚本

项目包含 `deploy.sh` 脚本，执行：
```bash
npm run deploy
```

详细部署说明请参考 `docs/部署文档/DEPLOY.md`。

## 🐛 常见问题

### 1. 数据库连接失败

**问题**：`DATABASE_URL` 未配置或格式错误。

**解决**：
- 检查 `.env` 文件中的 `DATABASE_URL`
- 确认 PostgreSQL 服务正在运行
- 验证数据库用户权限

### 2. JWT 验证失败

**问题**：`SUPABASE_JWT_SECRET` 未配置或配置错误。

**解决**：
- 从 Supabase Dashboard 获取正确的 JWT Secret
- 确保 `.env` 文件中的 `SUPABASE_JWT_SECRET` 配置正确
- 参考 `docs/配置SUPABASE_JWT_SECRET.md`

### 3. AI 解析失败

**问题**：`DEEPSEEK_API_KEY` 未配置或已过期。

**解决**：
- 检查 DeepSeek API 密钥是否有效
- 确认 API 配额是否充足
- 查看服务器日志了解详细错误信息

### 4. 日期时区问题

**说明**：项目使用中国时区（UTC+8）处理日期。数据库存储为 UTC 时间，但查询时会自动转换为中国时区。

### 5. 端口被占用

**问题**：`PORT 8000 is already in use`

**解决**：
```bash
# 修改 .env 中的 PORT
PORT=8001

# 或终止占用端口的进程
# Windows
netstat -ano | findstr :8000
taskkill /PID <pid> /F

# Linux/Mac
lsof -ti:8000 | xargs kill
```

## 📄 许可证

ISC License

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📝 更新日志

### v1.0.0
- 初始版本发布
- AI 智能账单解析功能
- Supabase JWT 认证集成
- Swagger API 文档
- PostgreSQL 数据库支持
- PM2 部署配置

