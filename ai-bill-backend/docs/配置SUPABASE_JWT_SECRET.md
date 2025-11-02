# 配置 SUPABASE_JWT_SECRET

## 📍 问题说明

如果看到警告信息：
```
⚠️ SUPABASE_JWT_SECRET 未配置，跳过 Token 验证
```

说明后端没有配置 Supabase JWT Secret，无法验证来自前端的 JWT Token。

## 🔧 解决步骤

### 步骤 1: 获取 Supabase JWT Secret

1. **登录 Supabase Dashboard**
   - 访问：https://supabase.com/dashboard
   - 登录你的账户

2. **选择项目**
   - 在项目列表中选择你的项目（项目 ID: `hqbnotdurmrarklruitv`）

3. **进入 API 设置**
   - 点击左侧菜单的 **Settings**（设置）
   - 选择 **API** 选项

4. **找到 JWT Secret**
   - 在页面中找到 **JWT Secret** 部分
   - 点击 **Reveal**（显示）按钮（如果需要）
   - 复制完整的 JWT Secret 值

### 步骤 2: 添加到 .env 文件

在 `ai-bill-backend/.env` 文件中添加或修改：

```env
SUPABASE_JWT_SECRET=你的JWT_Secret值
```

**示例**：
```env
SUPABASE_JWT_SECRET=your-super-secret-jwt-token-with-at-least-32-characters-long
```

### 步骤 3: 重启后端服务器

修改 `.env` 文件后，需要**重启后端服务器**才能生效：

```bash
# 停止当前服务器（Ctrl+C）
# 然后重新启动
npm run dev
```

### 步骤 4: 验证配置

启动服务器后，如果配置成功，应该**不会**再看到警告信息：
```
⚠️ SUPABASE_JWT_SECRET 未配置，跳过 Token 验证
```

## ⚠️ 重要提示

1. **不要将 JWT Secret 提交到 Git**
   - `.env` 文件已经在 `.gitignore` 中
   - 绝对不要将 JWT Secret 放在代码中

2. **JWT Secret 格式**
   - JWT Secret 通常是一个很长的字符串（至少 32 个字符）
   - 直接从 Supabase Dashboard 复制，不要修改

3. **环境区分**
   - 开发环境和生产环境应该使用不同的 JWT Secret
   - 生产环境的项目有独立的 JWT Secret

## 📝 当前 .env 文件示例

你的 `.env` 文件应该包含：

```env
# 数据库配置
DATABASE_URL=postgresql://username:password@host:port/database

# DeepSeek API Key
DEEPSEEK_API_KEY=your_deepseek_api_key_here

# Supabase JWT Secret（新增）
SUPABASE_JWT_SECRET=your_supabase_jwt_secret_here

# 服务器端口（可选）
PORT=8000
```

## 🔍 故障排查

### 如果仍然看到警告：

1. **检查 .env 文件位置**
   - 确保 `.env` 文件在 `ai-bill-backend/` 目录下
   - 不是在 `ai-bill-backend/src/` 或其他子目录

2. **检查变量名拼写**
   - 确保是 `SUPABASE_JWT_SECRET`（全大写）
   - 前后没有空格

3. **检查值是否正确**
   - 确保 JWT Secret 值正确（直接从 Supabase Dashboard 复制）
   - 不要包含引号（除非值本身包含特殊字符）

4. **重启服务器**
   - `.env` 文件只在服务器启动时加载
   - 修改后必须重启

5. **检查代码中的路径**
   - 确保 `dotenv.config()` 能正确找到 `.env` 文件
   - 如果使用相对路径，确保路径正确

## 🔗 相关文档

- [Supabase 配置说明](../ai-bill-mobile/docs/Supabase配置说明.md)
- [认证系统配置说明](../ai-bill-mobile/docs/认证系统配置说明.md)

