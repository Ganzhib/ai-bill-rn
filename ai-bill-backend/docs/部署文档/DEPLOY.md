# 后端部署指南

本指南将帮助您将后端项目部署到阿里云服务器上。

> 💡 **快速参考**: 查看 [DEPLOY_SUCCESS.md](./DEPLOY_SUCCESS.md) 了解成功部署的完整流程和注意事项

## 📋 前置要求

### 本地环境
- Node.js (v18+)
- npm 或 yarn
- SSH 客户端

### 服务器环境
- Linux 系统（推荐 Ubuntu 20.04+ 或 CentOS 7+）
- Node.js (v18+)
- PostgreSQL 数据库（如果数据库不在服务器上，需要确保网络可达）

## 🚀 快速部署

### 方法一：使用自动部署脚本（推荐）

#### Windows 用户

Windows 10/11 用户可以使用 PowerShell 脚本：

```powershell
# 在 PowerShell 中执行
.\deploy.ps1 -Host "你的服务器IP" -User "root" -Port "22"
```

如果需要使用 SSH 密钥：
```powershell
.\deploy.ps1 -Host "你的服务器IP" -User "root" -KeyPath "C:\path\to\your\private_key"
```

#### Linux/Mac 用户

1. **赋予执行权限**

   ```bash
   chmod +x deploy.sh
   ```

2. **执行部署**

   ```bash
   ./deploy.sh --host 你的服务器IP --user 你的用户名
   ```

   或者直接通过命令行参数传递：
   ```bash
   ./deploy.sh --host 47.xxx.xxx.xxx --user root --port 22
   ```

   首次部署会要求输入SSH密码。建议后续配置SSH密钥免密登录。

### 方法二：手动部署

#### 步骤1: 准备服务器环境

SSH 登录到服务器：
```bash
ssh root@你的服务器IP
```

安装 Node.js（如果未安装）：
```bash
# Ubuntu/Debian
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# CentOS/RHEL
curl -fsSL https://rpm.nodesource.com/setup_20.x | sudo bash -
sudo yum install -y nodejs
```

安装 PM2（进程管理器）：
```bash
sudo npm install -g pm2
```

#### 步骤2: 上传项目文件

在本地项目目录执行：
```bash
# 构建项目
npm run build

# 打包项目（排除 node_modules）
tar -czf ai-bill-backend.tar.gz dist/ package.json package-lock.json ecosystem.config.js

# 上传到服务器
scp ai-bill-backend.tar.gz root@你的服务器IP:/var/www/

# 在服务器上解压
ssh root@你的服务器IP
cd /var/www
mkdir -p ai-bill-backend
tar -xzf ai-bill-backend.tar.gz -C ai-bill-backend/
cd ai-bill-backend
```

#### 步骤3: 安装依赖

在服务器上执行：
```bash
npm ci --production
```

#### 步骤4: 配置环境变量

**方法一：自动上传（推荐）**

如果使用自动部署脚本（`deploy.sh` 或 `deploy.ps1`），脚本会自动将本地的 `.env` 文件上传到服务器，无需手动配置。

**方法二：手动配置**

如果需要手动创建或修改 `.env` 文件：
```bash
cd /var/www/ai-bill-backend
nano .env
```

添加以下配置：
```env
# 数据库配置
DATABASE_URL=postgresql://username:password@host:port/database

# DeepSeek API Key
DEEPSEEK_API_KEY=your_deepseek_api_key_here

# Supabase JWT Secret
SUPABASE_JWT_SECRET=your_supabase_jwt_secret_here

# 服务器端口
PORT=8000

# Node 环境
NODE_ENV=production
```

保存并退出（Ctrl+X, 然后 Y, 然后 Enter）

> 💡 **提示**：参考 `env.example` 文件了解所需的环境变量配置

#### 步骤5: 启动服务

使用 PM2 启动服务：
```bash
pm2 start ecosystem.config.js
pm2 save  # 保存PM2配置
pm2 startup  # 设置开机自启
```

查看服务状态：
```bash
pm2 status
pm2 logs ai-bill-backend
```

## 🔧 服务器配置

### 开放端口

确保防火墙开放后端服务端口（默认8000）：

```bash
# CentOS/RHEL
sudo firewall-cmd --permanent --add-port=8000/tcp
sudo firewall-cmd --reload

# Ubuntu/Debian
sudo ufw allow 8000/tcp
sudo ufw reload
```

### 配置 Nginx 反向代理（可选）

如果需要使用域名访问，可以配置 Nginx：

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:8000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

## 📝 常用命令

### PM2 管理命令

```bash
# 查看服务状态
pm2 status

# 查看日志
pm2 logs ai-bill-backend

# 重启服务
pm2 restart ai-bill-backend

# 停止服务
pm2 stop ai-bill-backend

# 删除服务
pm2 delete ai-bill-backend

# 查看服务详情
pm2 show ai-bill-backend

# 监控
pm2 monit
```

### 更新部署

```bash
# 1. 在本地构建
npm run build

# 2. 上传新的 dist 目录
scp -r dist/ root@服务器IP:/var/www/ai-bill-backend/

# 3. 在服务器上重启服务
ssh root@服务器IP
cd /var/www/ai-bill-backend
pm2 restart ai-bill-backend
```

## 🔍 故障排查

### 服务无法启动

1. 检查环境变量配置：
   ```bash
   cat /var/www/ai-bill-backend/.env
   ```

2. 检查 PM2 日志：
   ```bash
   pm2 logs ai-bill-backend --lines 50
   ```

3. 检查端口是否被占用：
   ```bash
   netstat -tulpn | grep 8000
   ```

### 数据库连接失败

1. 检查数据库配置是否正确
2. 检查数据库服务是否运行
3. 检查防火墙是否允许数据库连接
4. 测试数据库连接：
   ```bash
   psql "postgresql://username:password@host:port/database"
   ```

### 无法通过公网访问

1. 检查服务器防火墙规则
2. 检查阿里云安全组规则（需要开放对应端口）
3. 检查服务是否监听 0.0.0.0 而不是 localhost

## 🔐 安全建议

1. **使用 SSH 密钥登录**（而不是密码）：
   ```bash
   # 在本地生成密钥对
   ssh-keygen -t rsa -b 4096
   
   # 复制公钥到服务器
   ssh-copy-id -i ~/.ssh/id_rsa.pub root@服务器IP
   ```

2. **保护 .env 文件**：
   - 确保 `.env` 文件在本地已添加到 `.gitignore`，不会被提交到 Git
   - `.env` 文件包含敏感信息（API Key、数据库密码等），请妥善保管
   - 部署脚本会自动上传 `.env` 文件，确保本地文件内容正确

3. **定期更新系统**：
   ```bash
   sudo apt update && sudo apt upgrade  # Ubuntu
   sudo yum update  # CentOS
   ```

4. **配置防火墙规则**，只开放必要的端口

5. **使用 HTTPS**（生产环境推荐）

6. **定期备份数据库**

## 📱 使用 Apifox 联调

部署完成后，可以在 Apifox 中配置：

1. **创建环境**
   - 环境名称：生产环境
   - Base URL：`http://你的服务器IP:8000` 或 `https://你的域名`

2. **API 文档**
   - 访问 `http://你的服务器IP:8000/api-docs` 查看 Swagger 文档

3. **测试接口**
   - 使用 Apifox 测试各个接口功能

## 🆘 获取帮助

如果遇到问题：
1. 查看 PM2 日志：`pm2 logs ai-bill-backend`
2. 检查服务器系统日志：`journalctl -xe`
3. 验证环境变量：`pm2 env ai-bill-backend`

