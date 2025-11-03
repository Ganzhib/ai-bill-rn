# 调整 Token 过期时间说明

## 📋 概述

Token 的过期时间由 **Supabase 服务端**控制，需要在 Supabase Dashboard 中配置。本项目中有两种 Token：

1. **access_token（访问令牌）**：用于 API 请求，默认有效期通常为 **1 小时**
2. **refresh_token（刷新令牌）**：用于刷新 access_token，默认有效期通常为 **7-30 天**

## 🔧 调整方法

### 方法一：通过 Supabase Dashboard（推荐）

#### 步骤 1：登录 Supabase Dashboard

1. 访问：https://supabase.com/dashboard
2. 登录你的账户
3. 选择你的项目

#### 步骤 2：进入认证设置

1. 点击左侧菜单的 **Authentication**（认证）
2. 选择 **Settings**（设置）或 **Configuration**（配置）
3. 找到 **JWT Settings** 或 **Token Settings** 部分

#### 步骤 3：调整 Token 过期时间

在设置页面中，你可以配置：

**Access Token Expiry（访问令牌过期时间）**
- 默认值：3600 秒（1 小时）
- 可以调整为：
  - 更短时间（如 30 分钟）：提高安全性，但用户可能需要更频繁地刷新
  - 更长时间（如 24 小时）：减少刷新频率，但降低安全性

**Refresh Token Expiry（刷新令牌过期时间）**
- 默认值：通常为 7-30 天
- 可以调整为：
  - 更短时间（如 7 天）：提高安全性
  - 更长时间（如 90 天）：减少用户需要重新登录的频率

#### 步骤 4：保存设置

- 修改后点击 **Save**（保存）按钮
- 新设置会立即生效，但对已存在的 Session 可能不会立即生效
- 用户下次登录时，新设置的过期时间才会应用到新的 Session

### 方法二：通过 Supabase SQL Editor（高级）

如果需要更精细的控制，可以通过 SQL 在数据库层面修改配置：

1. 在 Supabase Dashboard 中，点击左侧菜单的 **SQL Editor**
2. 执行以下 SQL 查询来查看当前配置：

```sql
-- 查看当前认证配置
SELECT * FROM auth.config;
```

⚠️ **注意**：直接修改数据库配置有风险，建议优先使用方法一。

## 📝 配置示例

### 推荐的 Token 过期时间配置

#### 方案 1：标准配置（平衡安全性和用户体验）
```
Access Token: 3600 秒（1 小时）
Refresh Token: 604800 秒（7 天）
```

#### 方案 2：高安全性配置（适合金融、医疗等敏感应用）
```
Access Token: 1800 秒（30 分钟）
Refresh Token: 259200 秒（3 天）
```

#### 方案 3：高便利性配置（适合内部工具）
```
Access Token: 86400 秒（24 小时）
Refresh Token: 2592000 秒（30 天）
```

## 🔄 对现有代码的影响

### ✅ 无需修改代码

本项目已经实现了**自动 Token 刷新机制**，所以：

1. **前端代码无需修改**
   - `lib/supabase.js` 中已启用 `autoRefreshToken: true`
   - `app/_layout.tsx` 中已配置应用状态变化时的自动刷新
   - 只要 Supabase 端配置了新的过期时间，客户端会自动适应

2. **后端代码无需修改**
   - `auth.middleware.ts` 会自动验证新的 access_token
   - 只要 Token 格式不变（JWT），验证逻辑无需调整

### 📌 注意事项

1. **已存在的 Session 不受影响**
   - 修改过期时间后，当前已登录用户的 Session 仍使用旧的过期时间
   - 只有新登录的用户才会使用新的过期时间

2. **强制重新登录（可选）**
   - 如果需要所有用户立即使用新的过期时间，可以：
     - 清除所有用户的 Session（在 Supabase Dashboard 中操作）
     - 或者在应用中添加"清除所有 Session"的功能

3. **测试新的过期时间**
   - 修改后，建议测试登录流程
   - 确认自动刷新功能正常工作
   - 确认过期后的行为符合预期

## 🔍 验证配置是否生效

### 方法 1：检查 Session 信息

在前端代码中添加调试代码：

```typescript
import { supabase } from '@/lib/supabase';

// 获取当前 Session
const { data: { session } } = await supabase.auth.getSession();

if (session) {
  console.log('Access Token 过期时间:', new Date(session.expires_at! * 1000));
  console.log('过期剩余时间（秒）:', session.expires_in);
}
```

### 方法 2：查看 Token Payload

```typescript
// 解码 JWT Token 查看过期时间
const token = session?.access_token;
if (token) {
  const payload = JSON.parse(atob(token.split('.')[1]));
  console.log('Token 过期时间:', new Date(payload.exp * 1000));
  console.log('签发时间:', new Date(payload.iat * 1000));
}
```

## ⚠️ 重要提示

1. **安全性考虑**
   - 过长的 Token 过期时间会增加安全风险
   - 如果 Token 泄露，攻击者有更长时间可以利用
   - 建议根据应用的安全要求选择合适的过期时间

2. **用户体验考虑**
   - 过短的过期时间可能导致用户频繁需要重新登录
   - 合理利用 refresh_token 可以在安全性和便利性之间取得平衡

3. **生产环境**
   - 修改过期时间后，建议在测试环境先验证
   - 确认不会影响现有用户的使用体验

## 📚 相关文档

- [Token刷新机制说明.md](./Token刷新机制说明.md)
- [Supabase配置说明.md](./Supabase配置说明.md)
- [认证系统配置说明.md](./认证系统配置说明.md)

## 🔗 参考链接

- [Supabase Auth Settings](https://supabase.com/dashboard/project/_/auth/settings)
- [Supabase JWT Configuration](https://supabase.com/docs/guides/auth/tokens)
- [Supabase Auth Best Practices](https://supabase.com/docs/guides/auth/auth-deep-dive)


