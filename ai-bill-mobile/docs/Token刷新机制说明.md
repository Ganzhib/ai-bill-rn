# Token 刷新机制说明

## 📋 当前实现概览

代码中**有区分** `access_token` 和 `refresh_token`，但使用方式不同。

## 🔄 Token 类型和作用

### 1. **access_token（访问令牌）**
- **用途**：用于 API 请求的身份验证
- **有效期**：短期有效（通常 1 小时）
- **使用位置**：
  - 前端：每次 API 请求都携带在 `Authorization: Bearer <access_token>` header 中
  - 后端：验证 JWT Token 的有效性和用户身份

### 2. **refresh_token（刷新令牌）**
- **用途**：用于获取新的 `access_token`
- **有效期**：长期有效（通常 7-30 天）
- **使用位置**：
  - 前端：由 Supabase 客户端自动管理
  - 后端：不直接使用

## 💻 前端实现

### Session 结构

```typescript
interface Session {
  access_token: string;    // 用于 API 请求
  refresh_token: string;   // 用于刷新 access_token
  expires_at?: number;     // access_token 过期时间
  expires_in?: number;     // 有效时长（秒）
  token_type: string;      // 通常是 "bearer"
  user: {
    id: string;
    email?: string;
  };
}
```

### API 请求（只使用 access_token）

**文件**: `utils/api.ts`

```typescript
const getAuthToken = async (): Promise<string | null> => {
  const { data: { session } } = await supabase.auth.getSession();
  return session?.access_token || null;  // 只返回 access_token
};

// 在 API 请求中使用
const response = await fetch(`${API_BASE_URL}/records`, {
  headers: {
    'Authorization': `Bearer ${token}`,  // access_token
  },
});
```

### 自动刷新机制

**文件**: `lib/supabase.js`

```javascript
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,  // ✅ 启用自动刷新
    persistSession: true,     // ✅ 持久化 Session（包含 refresh_token）
    detectSessionInUrl: false,
  },
});
```

**文件**: `app/_layout.tsx`

```typescript
// 应用状态变化时管理 Token 刷新
AppState.addEventListener('change', (state) => {
  if (state === 'active') {
    supabase.auth.startAutoRefresh();  // 应用激活时开始刷新
  } else {
    supabase.auth.stopAutoRefresh();   // 应用后台时停止刷新
  }
});
```

## 🔐 后端实现

### Token 验证（只验证 access_token）

**文件**: `src/auth.middleware.ts`

```typescript
// 从请求 Header 获取 access_token
const authHeader = req.header('Authorization');
const token = authHeader.replace('Bearer ', '');  // access_token

// 验证 access_token（JWT）
const decoded = jwt.verify(token, SUPABASE_JWT_SECRET);
// 后端不处理 refresh_token
```

## 🔄 刷新流程

```
1. 用户登录
   ↓
2. Supabase 返回 Session
   - access_token (短期有效)
   - refresh_token (长期有效)
   ↓
3. Session 存储在 AsyncStorage
   ↓
4. API 请求使用 access_token
   ↓
5. 当 access_token 即将过期时、c'c'c'c'c'c'c'c'c'c'c'c'c'c'c'c'c'c'c
   ↓
6. Supabase 客户端自动使用 refresh_token
   ↓
7. 获取新的 access_token
   ↓
8. 更新 Session，继续使用新的 access_token
```

## 📝 关键点

### ✅ 已实现的功能

1. **自动刷新**：Supabase 客户端自动处理 token 刷新
2. **持久化**：Session（包含两个 token）存储在 AsyncStorage
3. **应用状态管理**：应用激活/后台时控制刷新行为
4. **API 请求**：自动携带最新的 access_token

### ⚠️ 注意事项

1. **前端只发送 access_token**
   - 所有 API 请求只携带 `access_token`
   - `refresh_token` 只在客户端内部使用，不会发送到后端

2. **后端只验证 access_token**
   - 后端使用 JWT Secret 验证 `access_token`
   - 后端不处理 `refresh_token`

3. **刷新是自动的**
   - Supabase 客户端会在 `access_token` 过期前自动刷新
   - 不需要手动调用刷新接口

4. **Token 过期处理**
   - 如果 `access_token` 过期且 `refresh_token` 也过期，用户需要重新登录
   - 如果 `refresh_token` 仍然有效，会自动获取新的 `access_token`

## 🔍 代码位置总结

| 文件 | 功能 | 使用的 Token |
|------|------|-------------|
| `utils/api.ts` | API 请求 | `access_token` |
| `lib/supabase.js` | 客户端配置 | 自动管理两个 token |
| `app/_layout.tsx` | 刷新控制 | 通过 Supabase API 管理 |
| `contexts/AuthContext.tsx` | Session 管理 | 保存完整的 Session（包含两个 token）|
| `src/auth.middleware.ts` | Token 验证 | 只验证 `access_token` |

## 💡 总结

- ✅ **有区分**：代码中同时使用 `access_token` 和 `refresh_token`
- ✅ **自动刷新**：Supabase 客户端自动处理 token 刷新
- ✅ **前端使用**：API 请求只使用 `access_token`
- ✅ **后端验证**：只验证 `access_token`
- ✅ **持久化**：两个 token 都存储在 AsyncStorage

这是一个标准的 JWT + Refresh Token 实现模式！

