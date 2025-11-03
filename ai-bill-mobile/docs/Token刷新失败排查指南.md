# Token 刷新失败排查指南

## 🔍 问题说明

当 `access_token` 过期时，使用 `refresh_token` 刷新时，Supabase 服务器**没有返回新的 `access_token`**。

## 📋 重要说明

**刷新流程不经过我们的后端**：

```
前端 (React Native)
  ↓
调用 supabase.auth.refreshSession()
  ↓
直接请求 Supabase 认证服务器 (不是我们的 Express 后端)
  ↓
Supabase 验证 refresh_token
  ↓
返回新的 Session（包含新的 access_token 和 refresh_token）
```

**我们的后端只验证 access_token，不处理 refresh_token 刷新**。

## 🔧 排查步骤

### 1. 检查 Supabase 配置

确认环境变量正确：
- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`

### 2. 检查 Session 状态

使用调试工具查看：

```typescript
import { printTokenDebugInfo, testTokenRefresh } from '@/utils/tokenDebug';

// 打印当前 Token 信息
await printTokenDebugInfo();

// 测试刷新
const result = await testTokenRefresh();
console.log('刷新测试结果:', result);
```

### 3. 常见原因和解决方案

#### ❌ 原因 1: refresh_token 已过期
**症状**：
- `refreshSession()` 返回错误
- 错误信息包含 "refresh_token" 或 "expired"

**解决**：
- 用户需要重新登录

#### ❌ 原因 2: refresh_token 无效
**症状**：
- 返回 401 或 403 错误
- Session 中没有 refresh_token

**解决**：
- 检查是否 Session 被清除
- 检查 AsyncStorage 是否正常工作
- 重新登录

#### ❌ 原因 3: Supabase 项目配置问题
**症状**：
- 刷新请求返回 400 或 500
- 错误信息不明确

**解决**：
1. 检查 Supabase Dashboard
2. 确认项目状态正常
3. 检查 API 设置是否正确

#### ❌ 原因 4: 网络问题
**症状**：
- 请求超时
- 网络错误

**解决**：
- 检查网络连接
- 确认可以访问 Supabase 服务器

#### ❌ 原因 5: Session 数据损坏
**症状**：
- Session 存在但 refresh_token 为空
- 刷新后返回 null

**解决**：
- 清除 AsyncStorage 中的 Session
- 重新登录

## 🛠️ 调试工具

### 使用调试函数

在代码中任何地方调用：

```typescript
import { printTokenDebugInfo, testTokenRefresh, getTokenDebugInfo } from '@/utils/tokenDebug';

// 1. 打印当前 Token 状态
await printTokenDebugInfo();

// 2. 测试刷新功能
const testResult = await testTokenRefresh();
console.log('刷新测试:', testResult);

// 3. 获取详细信息对象
const info = await getTokenDebugInfo();
console.log('Token 信息:', info);
```

### 查看控制台日志

代码已经添加了详细的日志输出，包括：
- ✅ Session 状态
- ✅ Token 是否存在
- ✅ 过期时间
- ✅ 刷新过程
- ✅ 错误详情

## 🔍 检查清单

- [ ] 环境变量 `EXPO_PUBLIC_SUPABASE_URL` 是否正确
- [ ] 环境变量 `EXPO_PUBLIC_SUPABASE_ANON_KEY` 是否正确
- [ ] Session 中是否有 `refresh_token`
- [ ] `refresh_token` 是否过期（通常 7-30 天）
- [ ] 网络连接是否正常
- [ ] Supabase 项目是否正常运行
- [ ] AsyncStorage 是否正常工作
- [ ] 是否有控制台错误信息

## 📝 手动测试步骤

1. **登录**
   ```typescript
   const { data, error } = await supabase.auth.signInWithPassword({
     email: 'your@email.com',
     password: 'password',
   });
   console.log('登录结果:', { data, error });
   ```

2. **检查 Session**
   ```typescript
   const { data: { session } } = await supabase.auth.getSession();
   console.log('当前 Session:', {
     hasAccessToken: !!session?.access_token,
     hasRefreshToken: !!session?.refresh_token,
     expiresAt: session?.expires_at,
   });
   ```

3. **手动刷新**
   ```typescript
   const { data: { session: newSession }, error } = 
     await supabase.auth.refreshSession();
   console.log('刷新结果:', {
     error,
     hasNewAccessToken: !!newSession?.access_token,
     newSession,
   });
   ```

## 🔗 相关文档

- [Supabase Auth 文档](https://supabase.com/docs/guides/auth)
- [Token 刷新机制说明](./Token刷新机制说明.md)
- [Token 刷新问题修复说明](./Token刷新问题修复说明.md)

## 💡 下一步

如果问题仍然存在，请：
1. 运行调试工具并查看输出
2. 检查 Supabase Dashboard 中的项目状态
3. 查看浏览器/设备控制台的完整错误信息
4. 确认 Supabase URL 和 Key 是否正确

