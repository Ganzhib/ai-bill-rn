# Supabase 架构原理

## 概述

本文档说明 Supabase 在 React Native 移动应用中的工作原理和架构。

## 架构流程图

```
┌─────────────────┐
│   你的移动应用    │
│  (React Native)  │
└────────┬────────┘
         │
         │ HTTP/REST API + WebSocket
         │
┌────────▼────────────────────────┐
│      Supabase 客户端库            │
│  (@supabase/supabase-js)         │
│  - 封装 HTTP 请求                │
│  - 管理认证 Token                │
│  - 处理实时订阅                  │
└────────┬────────────────────────┘
         │
         │ HTTPS 请求
         │
┌────────▼────────────────────────┐
│     Supabase 云服务器            │
│  - REST API (PostgREST)         │
│  - 认证服务 (GoTrue)             │
│  - 实时引擎 (Realtime)           │
│  - PostgreSQL 数据库             │
└──────────────────────────────────┘
```

## 各组件说明

### 1. React Native 移动应用

**作用**：
- 用户交互界面
- 业务逻辑处理
- 数据展示和用户操作

**技术栈**：
- React Native
- Expo Router（导航）
- NativeWind（样式）

### 2. Supabase 客户端库 (@supabase/supabase-js)

**作用**：
- 封装与 Supabase 服务器通信的底层细节
- 提供简洁的 JavaScript/TypeScript API

**主要功能**：

#### 2.1 封装 HTTP 请求
```javascript
// 客户端代码只需要这样写
const { data, error } = await supabase
  .from('records')
  .select('*')

// 客户端库内部会：
// 1. 构建 HTTP 请求
// 2. 添加认证 headers
// 3. 处理请求/响应转换
```

#### 2.2 管理认证 Token
- 自动存储和刷新 JWT Token
- 处理 Token 过期
- 使用 AsyncStorage 持久化会话

#### 2.3 处理实时订阅
```javascript
// 客户端库封装 WebSocket 连接
const subscription = supabase
  .channel('records')
  .on('postgres_changes', { event: 'INSERT', schema: 'public' }, payload => {
    // 处理实时数据更新
  })
  .subscribe()
```

### 3. Supabase 云服务器

**架构组件**：

#### 3.1 REST API (PostgREST)
- **作用**：将 PostgreSQL 数据库暴露为 RESTful API
- **特点**：
  - 自动生成 CRUD 端点
  - 支持复杂的查询（过滤、排序、分页）
  - 遵循 OpenAPI 规范

**示例请求流程**：
```
移动应用 → POST /rest/v1/records
         ↓
PostgREST → 解析 SQL 查询
         ↓
PostgreSQL → 执行查询
         ↓
PostgREST → 返回 JSON 响应
         ↓
移动应用 ← 接收数据
```

#### 3.2 认证服务 (GoTrue)
- **作用**：处理用户认证和授权
- **功能**：
  - 用户注册/登录
  - JWT Token 生成和验证
  - 第三方登录（OAuth）
  - 密码重置

**认证流程**：
```
1. 用户登录
   ↓
2. GoTrue 验证凭据
   ↓
3. 生成 JWT Token（包含用户 ID 和权限）
   ↓
4. 返回 Token 给客户端
   ↓
5. 客户端后续请求携带 Token
   ↓
6. PostgREST 验证 Token，应用 RLS 策略
```

#### 3.3 实时引擎 (Realtime)
- **作用**：提供数据库变更的实时通知
- **技术**：基于 WebSocket 和 PostgreSQL 的 LISTEN/NOTIFY
- **用途**：
  - 实时数据同步
  - 协作功能
  - 即时通知

**实时订阅流程**：
```
1. 客户端建立 WebSocket 连接
   ↓
2. 订阅特定表或频道
   ↓
3. PostgreSQL 触发变更事件
   ↓
4. Realtime 引擎捕获变更
   ↓
5. 通过 WebSocket 推送给订阅的客户端
```

#### 3.4 PostgreSQL 数据库
- **作用**：存储所有数据
- **特性**：
  - 关系型数据库
  - 支持 Row Level Security (RLS)
  - 支持存储过程和触发器
  - ACID 事务支持

## 数据流向

### 查询数据流程

```
┌─────────────┐
│  移动应用     │
│  getRecords() │
└──────┬───────┘
       │
       │ supabase.from('records').select()
       │
┌──────▼─────────────────┐
│ Supabase 客户端库       │
│ - 添加认证 headers      │
│ - 构建 REST API URL     │
└──────┬─────────────────┘
       │
       │ HTTPS POST /rest/v1/records?select=*
       │ Headers: Authorization: Bearer <token>
       │
┌──────▼─────────────────┐
│  Supabase 服务器        │
│  PostgREST              │
│  - 验证 JWT Token       │
│  - 应用 RLS 策略        │
│  - 转换为 SQL 查询      │
└──────┬─────────────────┘
       │
       │ SQL: SELECT * FROM records WHERE ...
       │
┌──────▼─────────────────┐
│  PostgreSQL 数据库      │
│  - 执行查询             │
│  - 返回结果集           │
└──────┬─────────────────┘
       │
       │ JSON 响应: [{ id: 1, ... }, ...]
       │
┌──────▼─────────────────┐
│  移动应用               │
│  接收并更新 UI          │
└────────────────────────┘
```

### 插入数据流程

```
┌─────────────┐
│  移动应用     │
│  createRecord() │
└──────┬───────┘
       │
       │ supabase.from('records').insert({...})
       │
┌──────▼─────────────────┐
│ Supabase 客户端库       │
│ - 序列化为 JSON         │
│ - 添加认证 headers      │
└──────┬─────────────────┘
       │
       │ HTTPS POST /rest/v1/records
       │ Body: { userId: '...', amount: 100, ... }
       │
┌──────▼─────────────────┐
│  Supabase 服务器        │
│  PostgREST              │
│  - 验证 JWT Token       │
│  - 应用 RLS 策略        │
│  - 执行 INSERT          │
└──────┬─────────────────┘
       │
       │ SQL: INSERT INTO records ...
       │
┌──────▼─────────────────┐
│  PostgreSQL 数据库      │
│  - 插入数据             │
│  - 返回新记录           │
└──────┬─────────────────┘
       │
       │ JSON 响应: { id: 123, ... }
       │
┌──────▼─────────────────┐
│  移动应用               │
│  显示成功/更新 UI       │
└────────────────────────┘
```

## 安全机制

### Row Level Security (RLS)

PostgreSQL 的行级安全策略，确保用户只能访问自己的数据：

```sql
-- 示例：用户只能查看自己的记录
CREATE POLICY "Users can view own records" ON records
  FOR SELECT
  USING (auth.uid() = user_id);
```

**工作流程**：
1. 客户端请求携带 JWT Token
2. PostgREST 验证 Token，提取用户 ID
3. 自动应用相应的 RLS 策略
4. 只返回用户有权限的数据

### JWT Token 验证

```
客户端请求
  ↓
携带 Authorization Header
  ↓
Supabase 服务器验证 Token 签名
  ↓
提取用户信息和权限
  ↓
应用 RLS 策略
  ↓
执行数据库操作
```

## 优势

### 1. 简化开发
- **无需编写后端 API**：PostgREST 自动生成 REST API
- **类型安全**：TypeScript 支持
- **实时同步**：内置实时订阅功能

### 2. 安全性
- **自动应用 RLS**：数据库层面的安全策略
- **JWT 认证**：标准的认证机制
- **HTTPS 加密**：所有通信加密传输

### 3. 可扩展性
- **云托管**：无需管理服务器
- **自动扩展**：Supabase 处理负载
- **全球 CDN**：快速响应

### 4. 开发体验
- **实时预览**：数据库变更立即反映
- **自动生成 API**：无需手动编写 CRUD
- **丰富的工具**：Dashboard、SQL Editor、API Docs

## 本项目的使用场景

### 当前使用
- **存储账单记录**：通过 Supabase 客户端写入数据库
- **查询账单数据**：通过 REST API 获取记录
- **用户认证**（未来）：可以使用 Supabase Auth

### 配置位置
- **客户端配置**：`ai-bill-mobile/lib/supabase.js`
- **数据库连接**：后端使用 Drizzle ORM 直接连接 PostgreSQL
- **API 路由**：`ai-bill-backend/src/recordRoute.ts`、`chatRoute.ts`

## 相关链接

- Supabase 官方文档：https://supabase.com/docs
- PostgREST 文档：https://postgrest.org
- PostgreSQL RLS：https://www.postgresql.org/docs/current/ddl-rowsecurity.html
- JWT 介绍：https://jwt.io/introduction

