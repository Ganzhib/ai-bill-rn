# 部署成功总结文档

## ✅ 成功部署记录

**部署日期**: 2025-11-03  
**服务器**: 120.27.139.9 (ganzhibin.icu)  
**部署脚本**: `deploy.sh` (通过 Git Bash 执行)

---

## 🚀 成功使用的脚本和命令

### Windows 用户（推荐方式）

使用 **Git Bash** 执行 `deploy.sh` 脚本：

```bash
bash -c "cd '/c/Users/luli_/OneDrive/Desktop/ai-bill-rn/ai-bill-backend' && ./deploy.sh --host 120.27.139.9 --user root --key ~/.ssh/id_rsa"
```

### Linux/Mac 用户

```bash
cd ai-bill-backend
chmod +x deploy.sh
./deploy.sh --host 120.27.139.9 --user root --key ~/.ssh/id_rsa
```

---

## 📋 完整部署流程

### 阶段 1: 准备阶段 ✅

#### 本地环境准备
- [x] Node.js (v18+) 已安装
- [x] 项目已构建成功（`npm run build`）
- [x] `.env` 文件存在且配置正确
- [x] SSH 密钥已配置，可以免密登录服务器

#### 服务器信息
- **服务器IP**: 120.27.139.9
- **域名**: ganzhibin.icu
- **SSH用户**: root
- **SSH端口**: 22
- **部署路径**: /var/www/ai-bill-backend

### 阶段 2: 自动部署（脚本执行）✅

脚本自动完成以下步骤：

1. **[1/8] 测试SSH连接**
   - 验证 SSH 密钥和服务器连接

2. **[2/8] 创建部署目录**
   - 在服务器上创建 `/var/www/ai-bill-backend` 目录

3. **[3/8] 构建项目**
   - 本地执行 `npm run build`
   - 生成 `dist/` 目录

4. **[4/8] 打包项目文件**
   - 打包文件：`dist/`, `package.json`, `package-lock.json`, `ecosystem.config.js`, `.env` 等
   - ✅ **注意**: `.env` 文件会自动包含

5. **[5/8] 上传文件到服务器**
   - 使用 `scp` 上传打包文件

6. **[6/8] 在服务器上安装依赖**
   - 自动安装 Node.js（如未安装）
   - 自动安装 PM2（如未安装）
   - 执行 `npm install --production` 安装依赖
   - ⚠️ **注意**: 使用 `npm install` 而不是 `npm ci`（避免卡住）

7. **[7/8] 启动服务**
   - 使用 PM2 启动服务（`ecosystem.config.js`）
   - 配置开机自启

8. **[8/8] 检查服务状态**
   - 显示 PM2 状态和日志

### 阶段 3: 手动配置（如需要）✅

#### 3.1 手动上传 .env 文件（如果自动上传失败）

```bash
scp -i ~/.ssh/id_rsa .env root@120.27.139.9:/var/www/ai-bill-backend/.env
```

#### 3.2 配置服务器防火墙

```bash
ssh root@120.27.139.9
ufw allow 8000/tcp
ufw reload
```

#### 3.3 配置阿里云安全组（必需）

1. 登录阿里云控制台
2. 进入 **云服务器ECS** → **网络与安全** → **安全组**
3. 找到服务器对应的安全组，点击 **配置规则**
4. 添加安全组规则：
   - **规则方向**: 入方向
   - **授权策略**: 允许
   - **协议类型**: 自定义TCP
   - **端口范围**: 8000/8000
   - **授权对象**: 0.0.0.0/0（或指定IP）
   - **描述**: 后端API服务端口
5. 保存

### 阶段 4: 验证部署 ✅

#### 检查服务状态

```bash
ssh root@120.27.139.9
pm2 status
pm2 logs ai-bill-backend
```

#### 测试访问

- **API地址**: http://120.27.139.9:8000
- **API文档**: http://120.27.139.9:8000/api-docs
- **域名访问**: http://ganzhibin.icu:8000

---

## ⚠️ 重要注意事项

### 1. 脚本选择

- ✅ **Windows 用户**: 使用 `deploy.sh` + Git Bash（推荐）
- ✅ **Linux/Mac 用户**: 直接使用 `deploy.sh`
- ❌ **不推荐**: `deploy.ps1`（PowerShell 存在编码问题）

### 2. 环境要求

#### 本地环境必须
```bash
- Node.js (v18+)
- npm 或 yarn
- Git Bash（Windows）或原生 Bash（Linux/Mac）
- SSH 客户端
```

#### 服务器环境必须
```bash
- Linux 系统（Ubuntu/CentOS）
- Node.js (v18+)
- PM2（脚本会自动安装）
- 已配置 SSH 密钥免密登录
```

### 3. 依赖安装配置

**重要**: 脚本中使用 `npm install --production` 而不是 `npm ci`，原因：
- `npm ci` 在某些情况下会卡住或失败
- `npm install` 更稳定，适合生产环境

如果遇到依赖安装问题，可以在服务器上手动执行：
```bash
cd /var/www/ai-bill-backend
npm install --production
```

### 4. 生产环境注意事项

#### ❌ 绝对不要在生产环境运行

```bash
npm run dev  # 这是开发模式，使用 nodemon 运行 TypeScript
```

#### ✅ 正确的运行方式

```bash
# 使用 PM2 运行编译后的代码
pm2 start ecosystem.config.js
pm2 restart ai-bill-backend

# PM2 会自动运行 dist/index.js（编译后的代码）
```

### 5. 防火墙配置（两层防护）

#### 服务器防火墙（脚本中未自动配置）

```bash
# Ubuntu/Debian
ufw allow 8000/tcp
ufw reload

# CentOS/RHEL
firewall-cmd --permanent --add-port=8000/tcp
firewall-cmd --reload
```

#### 阿里云安全组（必须手动配置）

**这是外部访问的关键**，必须在阿里云控制台配置：
- 入方向规则
- 协议：TCP
- 端口：8000
- 授权对象：0.0.0.0/0

### 6. 环境变量文件 (.env)

- ✅ `.env` 文件会自动上传到服务器
- ⚠️ 确保本地 `.env` 文件配置正确（包含数据库、API密钥等）
- ⚠️ 确保 `.env` 文件已添加到 `.gitignore`，不会提交到代码库
- 📝 部署后检查服务器上的 `.env` 文件：
  ```bash
  ssh root@120.27.139.9
  cat /var/www/ai-bill-backend/.env
  ```

### 7. PM2 进程管理

```bash
# 查看状态
pm2 status

# 查看日志（实时）
pm2 logs ai-bill-backend

# 查看日志（最近N行）
pm2 logs ai-bill-backend --lines 50

# 重启服务
pm2 restart ai-bill-backend

# 停止服务
pm2 stop ai-bill-backend

# 删除服务
pm2 delete ai-bill-backend

# 保存PM2配置
pm2 save

# 配置开机自启
pm2 startup
```

### 8. 服务地址和访问

#### 服务器信息
- **IP地址**: 120.27.139.9
- **域名**: ganzhibin.icu
- **端口**: 8000

#### 访问地址
- **API基础地址**: `http://120.27.139.9:8000`
- **API文档**: `http://120.27.139.9:8000/api-docs`
- **域名访问**: `http://ganzhibin.icu:8000`

#### Apifox 配置
- **环境名称**: 生产环境
- **Base URL**: `http://120.27.139.9:8000`
- **API文档**: `http://120.27.139.9:8000/api-docs`

---

## 🔄 更新部署流程

当代码有更新时，重新部署：

```bash
# 1. 本地构建
cd ai-bill-backend
npm run build

# 2. 重新执行部署脚本
./deploy.sh --host 120.27.139.9 --user root --key ~/.ssh/id_rsa

# 脚本会自动：
# - 重新打包并上传文件
# - 在服务器上安装依赖（如有更新）
# - 重启 PM2 服务
```

或者手动更新：

```bash
# 1. 构建并打包
npm run build
tar -czf update.tar.gz dist/ package.json

# 2. 上传到服务器
scp update.tar.gz root@120.27.139.9:/var/www/ai-bill-backend/

# 3. 在服务器上解压并重启
ssh root@120.27.139.9
cd /var/www/ai-bill-backend
tar -xzf update.tar.gz
pm2 restart ai-bill-backend
```

---

## 🐛 故障排查指南

### 问题 1: 无法 SSH 连接

**症状**: `SSH连接失败，请检查服务器地址、用户名和密码/密钥`

**解决方案**:
```bash
# 检查SSH密钥
ls -la ~/.ssh/id_rsa

# 测试SSH连接
ssh -i ~/.ssh/id_rsa root@120.27.139.9

# 如果失败，检查：
# 1. 服务器IP是否正确
# 2. SSH密钥是否已添加到服务器
# 3. 服务器SSH服务是否运行
```

### 问题 2: 构建失败

**症状**: `构建失败` 或编译错误

**解决方案**:
```bash
# 本地检查
npm run build

# 检查 TypeScript 配置
cat tsconfig.json

# 检查代码错误
npx tsc --noEmit
```

### 问题 3: 依赖安装卡住

**症状**: 部署在 `[6/8] 在服务器上安装依赖...` 步骤卡住

**解决方案**:
- 脚本已配置使用 `npm install --production`（更稳定）
- 如果仍然卡住，手动执行：
  ```bash
  ssh root@120.27.139.9
  cd /var/www/ai-bill-backend
  npm install --production
  ```

### 问题 4: 服务无法启动

**症状**: PM2 状态显示 `errored` 或 `stopped`

**解决方案**:
```bash
# 查看详细日志
pm2 logs ai-bill-backend --lines 50

# 检查 dist/index.js 是否存在
ls -la dist/index.js

# 检查 .env 文件
cat .env

# 手动测试运行
node dist/index.js
```

### 问题 5: 无法从外网访问

**症状**: 本地可以访问，但外网无法访问

**检查清单**:
1. ✅ 服务器防火墙已开放（`ufw allow 8000/tcp`）
2. ❓ **阿里云安全组是否已开放 8000 端口**（常见原因）
3. ✅ 服务是否监听 `0.0.0.0:8000`（不是 `localhost`）
4. ✅ PM2 服务是否正常运行

**检查命令**:
```bash
# 检查端口监听
netstat -tuln | grep 8000
# 应该显示: tcp  0.0.0.0:8000

# 检查防火墙
ufw status | grep 8000

# 检查PM2
pm2 status
```

### 问题 6: 服务崩溃重启

**症状**: PM2 显示服务频繁重启（↺ 数字很大）

**解决方案**:
```bash
# 查看错误日志
pm2 logs ai-bill-backend --err

# 检查内存使用
pm2 monit

# 检查环境变量
pm2 env ai-bill-backend

# 检查数据库连接（如果是数据库问题）
# 查看 .env 中的 DATABASE_URL
```

---

## 📝 快速参考命令

### 部署命令

```bash
# Windows (Git Bash)
bash -c "cd '/c/Users/你的用户名/项目路径/ai-bill-backend' && ./deploy.sh --host 你的服务器IP --user root --key ~/.ssh/id_rsa"

# Linux/Mac
cd ai-bill-backend
./deploy.sh --host 你的服务器IP --user root --key ~/.ssh/id_rsa
```

### PM2 常用命令

```bash
# 查看状态
pm2 status

# 查看日志
pm2 logs ai-bill-backend

# 重启服务
pm2 restart ai-bill-backend

# 停止服务
pm2 stop ai-bill-backend

# 删除服务
pm2 delete ai-bill-backend
```

### 服务器检查命令

```bash
# 检查服务运行
pm2 status
pm2 logs ai-bill-backend --lines 20

# 检查端口
netstat -tuln | grep 8000

# 检查防火墙
ufw status

# 检查环境变量
cat /var/www/ai-bill-backend/.env
```

---

## 📊 部署检查清单

部署完成后，使用此清单验证：

- [ ] PM2 服务状态为 `online`
- [ ] 端口 8000 正在监听 `0.0.0.0:8000`
- [ ] 服务器防火墙已开放 8000 端口
- [ ] 阿里云安全组已配置 8000 端口规则
- [ ] `.env` 文件存在于服务器且配置正确
- [ ] 可以访问 `http://服务器IP:8000/api-docs`
- [ ] PM2 日志没有错误信息
- [ ] Apifox 可以正常连接和测试 API

---

## 📚 相关文档

- [DEPLOY.md](./DEPLOY.md) - 详细部署文档
- [DEPLOY_PARAMS.md](./DEPLOY_PARAMS.md) - 部署参数说明
- [env.example](./env.example) - 环境变量示例

---

## ✅ 部署成功确认

**当前状态**: ✅ 部署成功，服务运行正常

- **服务地址**: http://120.27.139.9:8000
- **API文档**: http://120.27.139.9:8000/api-docs
- **PM2状态**: online
- **最后更新**: 2025-11-03

