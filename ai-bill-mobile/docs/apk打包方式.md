# 如何生成 APK 文件

## 方法 1: 使用 EAS Build（推荐，无需 Android SDK）

### 步骤 1: 登录 Expo 账号

```bash
eas login
```

如果没有账号，先注册：
```bash
eas register
```

### 步骤 2: 构建 APK

```bash
# 构建预览版 APK（用于测试）
eas build --platform android --profile preview

# 或者构建生产版 APK
eas build --platform android --profile production
```

### 步骤 3: 下载 APK

构建完成后：
1. 访问 https://expo.dev 查看构建状态
2. 构建完成后点击下载按钮
3. 将 APK 文件传输到手机并安装

### 优点
- ✅ 不需要安装 Android SDK
- ✅ 在云端构建，不占用本地资源
- ✅ 自动处理签名和配置

---

## 方法 2: 本地构建（需要 Android SDK）

如果已经安装了 Android Studio 和 Android SDK：

```bash
# 生成 Android 项目
npx expo prebuild --platform android

# 构建 APK
cd android
./gradlew assembleRelease

# APK 文件位置: android/app/build/outputs/apk/release/app-release.apk
```

---

## 方法 3: 使用 Expo Go（开发测试，不是独立 APK）

```bash
# 启动开发服务器
npm start

# 用 Expo Go 扫码运行（这不是安装 APK，而是开发模式）
```

---

## 推荐流程

1. **开发阶段**: 使用 Expo Go (`npm start`)
2. **测试阶段**: 使用 EAS Build 构建预览版 APK
3. **发布阶段**: 使用 EAS Build 构建生产版 APK

## 常见问题

### Q: 需要付费吗？
A: Expo 提供免费的构建配额，对于个人开发足够使用。

### Q: APK 大小？
A: 通常 20-50MB，取决于依赖和资源。

### Q: 可以自定义包名吗？
A: 可以，在 `app.json` 中修改 `android.package` 字段。

