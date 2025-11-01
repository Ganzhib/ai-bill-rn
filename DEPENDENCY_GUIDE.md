# 依赖安装指南

## ⚠️ 重要提醒

在安装任何依赖之前，请遵循以下规则以确保版本兼容：

### 对于 Expo 项目：

1. **始终使用 Expo CLI：**
   ```bash
   npx expo install <package-name>
   ```
   不要使用 `npm install` 或 `yarn add`

2. **安装后验证：**
   ```bash
   npx expo-doctor
   ```
   确保显示 "17/17 checks passed"

3. **批量检查和修复：**
   ```bash
   # 检查所有依赖
   npx expo install --check
   
   # 自动修复版本冲突
   npx expo install --fix
   ```

### 快速检查命令

```bash
# 1. 查看需要更新的包
npx expo install --check

# 2. 自动修复版本
npx expo install --fix

# 3. 全面健康检查
npx expo-doctor
```

### 当前项目信息

- **Expo SDK:** 54.0.21
- **React Native:** 0.81.5
- **React:** 19.1.0

### 禁止的操作

❌ 不要手动修改 Expo 相关包的版本号  
❌ 不要使用 `npm install <expo-package>@latest`  
❌ 不要忽略 `expo-doctor` 的警告  

