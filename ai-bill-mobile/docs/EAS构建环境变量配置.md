# EAS 构建环境变量配置指南

## ⚠️ 重要说明

**`.env` 文件在 EAS Build 时不会被读取！**

- `.env` 文件在 `.easignore` 中被排除（安全原因）
- EAS Build 在云端服务器运行，无法访问本地 `.env` 文件
- 必须使用 **EAS Secrets** 来配置构建时的环境变量

## 🔐 配置 EAS Secrets

### 方法 1: 使用 EAS CLI（推荐）

```bash
# 设置 Supabase URL
eas secret:create --scope project --name EXPO_PUBLIC_SUPABASE_URL --value "你的Supabase URL"

# 设置 Supabase Anon Key
eas secret:create --scope project --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value "你的Supabase Anon Key"

# 设置 API Base URL（如果需要）
eas secret:create --scope project --name EXPO_PUBLIC_API_BASE_URL --value "你的API地址"
```

### 方法 2: 使用 Expo Dashboard

1. 访问 https://expo.dev
2. 登录后选择你的项目
3. 进入 "Credentials" → "Secrets"
4. 点击 "Create Secret"
5. 输入变量名和值：
   - 名称：`EXPO_PUBLIC_SUPABASE_URL`
   - 值：你的 Supabase URL
6. 重复步骤添加其他环境变量

### 查看已配置的 Secrets

```bash
# 列出所有项目级别的 secrets
eas secret:list --scope project
```

### 删除 Secrets

```bash
# 删除指定的 secret
eas secret:delete --scope project --name EXPO_PUBLIC_SUPABASE_URL
```

## 📝 更新 eas.json 配置

为了让环境变量在构建时可用，需要在 `eas.json` 中配置：

```json
{
  "build": {
    "preview": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      },
      "env": {
        "EXPO_PUBLIC_SUPABASE_URL": "",
        "EXPO_PUBLIC_SUPABASE_ANON_KEY": "",
        "EXPO_PUBLIC_API_BASE_URL": ""
      }
    },
    "production": {
      "android": {
        "buildType": "apk"
      },
      "env": {
        "EXPO_PUBLIC_SUPABASE_URL": "",
        "EXPO_PUBLIC_SUPABASE_ANON_KEY": "",
        "EXPO_PUBLIC_API_BASE_URL": ""
      }
    }
  }
}
```

**注意**：`env` 中的值留空即可，EAS 会自动从 Secrets 中读取对应名称的变量。

## 🔄 完整配置流程

### 步骤 1: 设置 EAS Secrets

```bash
# 设置所有需要的环境变量
eas secret:create --scope project --name EXPO_PUBLIC_SUPABASE_URL --value "https://xxxxx.supabase.co"
eas secret:create --scope project --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
eas secret:create --scope project --name EXPO_PUBLIC_API_BASE_URL --value "https://your-api.com"
```

### 步骤 2: 验证配置

```bash
# 查看已配置的 secrets
eas secret:list --scope project
```

应该看到：
```
Secrets:
  EXPO_PUBLIC_SUPABASE_URL (project)
  EXPO_PUBLIC_SUPABASE_ANON_KEY (project)
  EXPO_PUBLIC_API_BASE_URL (project)
```

### 步骤 3: 构建 APK

```bash
# 构建预览版
eas build --platform android --profile preview

# 构建生产版
eas build --platform android --profile production
```

## 🧪 本地开发 vs EAS 构建

### 本地开发（使用 .env）

本地开发时，`expo start` 会自动读取 `.env` 文件：

```bash
# .env 文件（仅在本地使用）
EXPO_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
EXPO_PUBLIC_API_BASE_URL=http://localhost:8000
```

### EAS 构建（使用 Secrets）

EAS Build 时，环境变量从 EAS Secrets 中读取：

```bash
# 不需要 .env 文件
# 使用 eas secret:create 配置
```

## 📋 检查清单

在构建 APK 前，确保：

- [ ] 已使用 `eas secret:create` 设置了所有环境变量
- [ ] 验证了 secrets：`eas secret:list --scope project`
- [ ] 在 `eas.json` 中配置了 `env` 字段（值留空）
- [ ] 本地有 `.env` 文件用于开发（可选，但推荐）

## ⚠️ 常见问题

### Q: 构建后应用无法连接 Supabase？

**A:** 检查是否正确设置了 EAS Secrets：

```bash
# 查看 secrets
eas secret:list --scope project

# 如果缺少，重新创建
eas secret:create --scope project --name EXPO_PUBLIC_SUPABASE_URL --value "你的URL"
```

### Q: 本地开发正常，但构建的 APK 闪退？

**A:** 很可能是环境变量未正确配置。检查：

1. Secrets 是否正确设置：`eas secret:list --scope project`
2. `eas.json` 中是否配置了 `env` 字段
3. 构建日志中是否有环境变量相关的错误

### Q: 可以为不同的构建配置设置不同的环境变量吗？

**A:** 可以！使用不同的 profile：

```json
{
  "build": {
    "preview": {
      "env": {
        "EXPO_PUBLIC_API_BASE_URL": "https://staging-api.com"
      }
    },
    "production": {
      "env": {
        "EXPO_PUBLIC_API_BASE_URL": "https://api.com"
      }
    }
  }
}
```

然后为不同环境创建不同的 secrets，或使用 `eas secret:create --scope build --name ...` 为特定构建配置。

### Q: Secrets 会暴露在 APK 中吗？

**A:** `EXPO_PUBLIC_*` 前缀的环境变量会被打包到应用中，任何人都可以从 APK 中提取。这是设计如此，因为：

- Supabase Anon Key 本身就是公开的（前端使用）
- URL 也是公开的
- 安全性通过 Supabase 的 Row Level Security (RLS) 策略保证

**不要**在 `EXPO_PUBLIC_*` 变量中存储真正的密钥！

## 🔗 相关文档

- [EAS Secrets 官方文档](https://docs.expo.dev/build-reference/variables/)
- [Expo 环境变量文档](https://docs.expo.dev/guides/environment-variables/)
- [Supabase 配置说明](./Supabase配置说明.md)

