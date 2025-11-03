# 解决 EAS Build 删除权限问题 (EPERM)

## 📋 问题总结

**错误现象**：
```
Failed to upload the project tarball to EAS Build
Reason: EPERM: operation not permitted, rmdir '...\ai-bill-backend'
```

**核心原因**：
1. `ai-bill-backend` 目录被 Git 跟踪（不在 `.gitignore` 中）
2. EAS 创建浅克隆时包含该目录
3. EAS 应用 `.easignore` 规则尝试删除该目录
4. Windows 文件系统由于文件被占用/锁定，删除操作失败

**根本解决方案**（⭐ 推荐）：
- 将 `ai-bill-backend/` 添加到 `.gitignore`
- 从 Git 索引中移除：`git rm -r --cached ai-bill-backend`
- 这样 EAS 克隆时就不会包含它，不需要删除操作

**快速修复**（临时方案）：
- 关闭所有占用文件的程序（Cursor、文件管理器等）
- 暂停 OneDrive 同步
- 重新运行构建

---

## 问题分析

错误信息：
```
Failed to upload the project tarball to EAS Build
Reason: EPERM: operation not permitted, rmdir 'C:\Users\luli_\AppData\Local\Temp\eas-cli-nodejs\...\ai-bill-backend'
```

**这不是后端代码的问题，而是 Windows 权限/文件占用问题**。

## EAS Build 工作流程（为什么会出错）

EAS Build 的执行流程如下：

1. **创建 Git 浅克隆**：
   - EAS CLI 在临时目录（`%LOCALAPPDATA%\Temp\eas-cli-nodejs\`）创建 Git 浅克隆
   - 这个克隆会包含 **Git 仓库中的所有文件**（包括已跟踪的文件）

2. **应用 `.easignore` 规则**：
   - EAS CLI 读取 `.easignore` 文件
   - 尝试删除匹配规则的文件/目录（如 `ai-bill-backend/`）

3. **问题发生点**：
   - 在 Windows 上，删除操作需要文件/目录未被占用
   - 由于文件被锁定，删除操作失败，返回 `EPERM` 错误
   - 构建流程因此中断

## 根本原因分析

### 1. **Git 仓库包含后端目录**（核心问题）

**关键发现**：`ai-bill-backend` 目录**没有被 `.gitignore` 忽略**，因此：
- 它被包含在 Git 仓库中
- EAS 浅克隆时会包含这个目录
- EAS 需要在临时目录中删除它（因为 `.easignore` 排除了它）
- 删除操作在 Windows 上更容易失败

**验证方法**：
```powershell
# 检查 ai-bill-backend 是否被 Git 跟踪
git ls-files | Select-String "ai-bill-backend"

# 如果返回文件列表，说明它被跟踪了
```

### 2. **Windows 文件系统特性**

Windows 的文件系统（NTFS）有以下特点：
- **文件锁定机制严格**：只要有任何进程持有文件句柄，删除就会失败
- **路径长度限制**：长路径可能导致操作失败（虽然 Windows 10+ 支持，但某些工具不支持）
- **OneDrive 同步干扰**：
  - OneDrive 客户端会持续监控文件变化
  - 在同步过程中会锁定文件，防止删除
  - 你的项目路径在 `OneDrive\Desktop\` 中，这个问题更严重

### 3. **临时目录权限问题**

临时目录 `%LOCALAPPDATA%\Temp\eas-cli-nodejs\` 中：
- 可能存在权限限制
- OneDrive 可能也在监控这个目录（如果临时目录在同步范围内）
- 防病毒软件可能在扫描临时文件

### 4. **文件占用来源**

以下程序可能导致文件被占用：
- **Cursor/VSCode**：如果打开了后端目录的文件
- **文件资源管理器**：正在浏览该目录
- **Node.js 进程**：后端服务可能正在运行
- **OneDrive**：正在同步文件
- **Windows Search**：正在索引文件
- **防病毒软件**：正在扫描文件
- **Git 客户端**：某些 Git GUI 工具会锁定文件

## 为什么问题持续存在

即使你配置了 `.easignore`，问题仍然存在，因为：

1. **`.easignore` 的作用时机不对**：
   - `.easignore` 是在 Git 克隆**之后**应用的
   - 这意味着 EAS 先克隆所有内容，再尝试删除不需要的部分
   - 删除操作在 Windows 上容易失败

2. **`.gitignore` 才是根本解决方案**：
   - 如果文件被 `.gitignore` 忽略，Git 根本不会跟踪它
   - EAS 浅克隆时就不会包含它
   - 不需要删除，也就不会有权限问题

## 解决方案

### 方案 0: 将后端目录添加到 `.gitignore`（最根本的解决方案）⭐

**这是最彻底和永久的解决方案**，因为：
- EAS 浅克隆时就不会包含后端目录
- 不需要删除操作，完全避免权限问题
- 适用于所有操作系统，不仅仅是 Windows

**步骤**：

1. **将 `ai-bill-backend` 添加到根目录的 `.gitignore`**：

```powershell
# 在项目根目录
Add-Content -Path .gitignore -Value "`nai-bill-backend/"
```

或者手动编辑 `.gitignore`，添加：
```
ai-bill-backend/
```

2. **如果后端目录已经被 Git 跟踪，需要先从仓库中移除**（但保留本地文件）：

```powershell
# 从 Git 索引中移除，但保留本地文件
git rm -r --cached ai-bill-backend

# 提交更改
git commit -m "Remove ai-bill-backend from Git tracking"
```

3. **验证**：

```powershell
# 检查是否被忽略
git check-ignore -v ai-bill-backend
# 应该返回：.gitignore:XX:ai-bill-backend

# 检查是否还在跟踪列表中
git ls-files | Select-String "ai-bill-backend"
# 应该返回空（或者只显示之前的缓存条目，推送后就会消失）
```

4. **推送到远程仓库**：

```powershell
git push origin master
```

**注意**：如果你需要后端代码也被 Git 管理，可以考虑：
- 将后端作为独立的 Git 仓库
- 或者使用 Git Submodule
- 或者只在需要时手动同步后端代码

### 方案 1: 关闭占用文件的程序（临时解决方案）

**步骤**：
1. 关闭 VSCode/Cursor 中所有打开的文件
2. 关闭文件资源管理器窗口（特别是后端目录）
3. 关闭可能访问文件的终端
4. 重新运行构建命令

```powershell
# 然后运行
cd ai-bill-mobile
eas build --platform android --profile preview
```

### 方案 2: 暂停 OneDrive 同步

如果你的项目在 OneDrive 中：

1. 右键点击系统托盘中的 OneDrive 图标
2. 选择"暂停同步" → "2 小时"
3. 运行构建命令
4. 构建完成后恢复同步

### 方案 3: 以管理员权限运行

1. 右键点击 PowerShell/Cmd
2. 选择"以管理员身份运行"
3. 重新执行构建命令

```powershell
cd ai-bill-mobile
eas build --platform android --profile preview
```

### 方案 4: 使用本地构建（避免 EAS 删除问题）

如果 EAS Build 持续遇到权限问题，使用本地构建：

```powershell
cd ai-bill-mobile

# 生成 Android 项目
npx expo prebuild --platform android

# 构建 APK
cd android
.\gradlew.bat assembleRelease

# APK 在: android\app\build\outputs\apk\release\app-release.apk
```

### 方案 5: 移动项目到非 OneDrive 位置

OneDrive 同步可能导致文件锁定，建议：

1. 将项目移动到本地磁盘（如 `C:\Projects\ai-bill-rn`）
2. 再运行 EAS Build

### 方案 6: 检查并结束占用进程

使用 PowerShell 检查占用文件的进程：

```powershell
# 检查占用 ai-bill-backend 目录的进程
Get-Process | Where-Object {$_.Path -like "*ai-bill-backend*"}

# 如果找到，可以结束进程（谨慎使用）
# Stop-Process -Name "进程名" -Force
```

## 诊断工具和检查清单

### 诊断脚本（PowerShell）

运行以下脚本来诊断问题：

```powershell
# 1. 检查 ai-bill-backend 是否被 Git 跟踪
Write-Host "`n=== 检查 Git 跟踪状态 ===" -ForegroundColor Yellow
$tracked = git ls-files | Select-String "ai-bill-backend"
if ($tracked) {
    Write-Host "⚠️  ai-bill-backend 被 Git 跟踪！" -ForegroundColor Red
    Write-Host "   建议：将其添加到 .gitignore（方案 0）" -ForegroundColor Yellow
    $tracked | Select-Object -First 5
} else {
    Write-Host "✅ ai-bill-backend 未被 Git 跟踪" -ForegroundColor Green
}

# 2. 检查 .gitignore 配置
Write-Host "`n=== 检查 .gitignore 配置 ===" -ForegroundColor Yellow
$gitignore = Get-Content .gitignore -ErrorAction SilentlyContinue
if ($gitignore | Select-String "ai-bill-backend") {
    Write-Host "✅ .gitignore 已配置 ai-bill-backend" -ForegroundColor Green
} else {
    Write-Host "⚠️  .gitignore 未配置 ai-bill-backend" -ForegroundColor Red
    Write-Host "   建议：添加 'ai-bill-backend/' 到 .gitignore" -ForegroundColor Yellow
}

# 3. 检查文件占用情况
Write-Host "`n=== 检查文件占用情况 ===" -ForegroundColor Yellow
$backendPath = Join-Path $PSScriptRoot "..\ai-bill-backend"
if (Test-Path $backendPath) {
    try {
        $null = [System.IO.File]::OpenWrite((Join-Path $backendPath "test.tmp"))
        Remove-Item (Join-Path $backendPath "test.tmp") -ErrorAction SilentlyContinue
        Write-Host "✅ 目录未被锁定，可以正常访问" -ForegroundColor Green
    } catch {
        Write-Host "⚠️  目录可能被锁定：$($_.Exception.Message)" -ForegroundColor Red
    }
}

# 4. 检查 OneDrive 路径
Write-Host "`n=== 检查 OneDrive 路径 ===" -ForegroundColor Yellow
if ($PWD.Path -like "*OneDrive*") {
    Write-Host "⚠️  项目在 OneDrive 路径中" -ForegroundColor Red
    Write-Host "   建议：暂停 OneDrive 同步或移动项目到本地目录" -ForegroundColor Yellow
} else {
    Write-Host "✅ 项目不在 OneDrive 路径中" -ForegroundColor Green
}

# 5. 检查占用进程
Write-Host "`n=== 检查可能的占用进程 ===" -ForegroundColor Yellow
$processes = @("Code", "Cursor", "node", "OneDrive")
foreach ($proc in $processes) {
    $found = Get-Process -Name $proc -ErrorAction SilentlyContinue
    if ($found) {
        Write-Host "⚠️  $proc 正在运行 (可能占用文件)" -ForegroundColor Yellow
    }
}
```

### 快速检查清单

在运行 EAS Build 前，确保：

- [ ] 已将 `ai-bill-backend/` 添加到 `.gitignore`（方案 0，推荐）
- [ ] 如果已添加到 `.gitignore`，已执行 `git rm -r --cached ai-bill-backend`
- [ ] 关闭了 VSCode/Cursor 中所有打开的文件
- [ ] 关闭了文件资源管理器窗口（特别是后端目录）
- [ ] 暂停了 OneDrive 同步（如果项目在 OneDrive）
- [ ] 关闭了所有终端窗口（除了运行构建的那个）
- [ ] 没有其他 Node.js 进程在运行
- [ ] 检查了 `.easignore` 配置是否正确

## 预防措施（长期建议）

### 选项 A: 配置 `.gitignore`（最推荐）⭐

**将 `ai-bill-backend` 添加到 `.gitignore`**：
- 这是最根本的解决方案
- 一次配置，永久有效
- 完全避免删除操作，不会遇到权限问题
- 适用于所有操作系统

详见 **方案 0**。

### 选项 B: 使用 Git Submodule（如果后端需要独立管理）

如果后端代码需要独立的 Git 仓库管理：

```powershell
# 1. 将后端移到独立目录并初始化新仓库
cd ..
git clone <backend-repo-url> ai-bill-backend
cd ai-bill-rn

# 2. 添加为 Submodule
git submodule add <backend-repo-url> ai-bill-backend

# 3. EAS 会自动处理 Submodule，不会遇到权限问题
```

### 选项 C: 将项目移到本地磁盘

将项目从 OneDrive 移动到本地磁盘：
- 可以避免 OneDrive 同步导致的文件锁定
- 但这不是根本解决方案，仍可能遇到其他文件占用问题

推荐路径：`C:\Projects\ai-bill-rn`

### 选项 D: 使用本地构建（如果不需要云端构建）

如果不需要 EAS 的云端构建功能：
- 使用本地构建可以完全避免这个问题
- 但需要安装 Android SDK 和配置环境

## 推荐流程（按优先级）

### 🥇 首选方案（永久解决）
**将 `ai-bill-backend` 添加到 `.gitignore`**（方案 0）
- ✅ 一次配置，永久解决
- ✅ 适用于所有操作系统
- ✅ 不需要后续维护
- ✅ 完全避免删除操作，不会遇到权限问题

### 🥈 临时解决方案（如果必须保留 Git 跟踪）
1. **立即解决**：
   - 关闭所有占用文件的程序（Cursor、文件管理器等）
   - 暂停 OneDrive 同步 2 小时
   - 重新运行构建命令
2. **短期方案**：
   - 每次构建前都执行上述步骤
   - 或者使用本地构建（方案 4）

### 🥉 替代方案
1. **移动项目到非 OneDrive 位置**（方案 5）
   - 移动到 `C:\Projects\ai-bill-rn` 等本地目录
   - 可以部分缓解 OneDrive 锁定问题
2. **使用本地构建**（方案 4）
   - 完全避免 EAS 的临时目录操作
   - 但需要安装 Android SDK

## 综合评估

| 方案 | 永久性 | 易用性 | 推荐度 | 适用场景 |
|------|--------|--------|--------|----------|
| 方案 0：添加到 .gitignore | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | **推荐：所有场景** |
| 方案 1：关闭占用程序 | ⭐ | ⭐⭐⭐ | ⭐⭐ | 临时使用 |
| 方案 2：暂停 OneDrive | ⭐ | ⭐⭐ | ⭐⭐ | OneDrive 用户 |
| 方案 4：本地构建 | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐ | 有 Android SDK |
| 方案 5：移动项目 | ⭐⭐⭐⭐ | ⭐⭐ | ⭐⭐⭐ | OneDrive 用户 |

**最终建议**：优先使用**方案 0**（添加到 `.gitignore`），这是最根本、最可靠的解决方案。


