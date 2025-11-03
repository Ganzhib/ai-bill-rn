#!/bin/bash

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 配置变量（请根据实际情况修改）
SERVER_HOST=""              # 服务器IP地址，例如: 47.xxx.xxx.xxx
SERVER_USER=""              # SSH用户名，例如: root
SERVER_PORT="22"            # SSH端口，默认22
DEPLOY_PATH="/var/www/ai-bill-backend"  # 服务器上的部署路径
SSH_KEY_PATH=""             # SSH私钥路径（可选，如果不使用密码登录）

# 从命令行参数获取配置
while [[ $# -gt 0 ]]; do
    case $1 in
        --host)
            SERVER_HOST="$2"
            shift 2
            ;;
        --user)
            SERVER_USER="$2"
            shift 2
            ;;
        --port)
            SERVER_PORT="$2"
            shift 2
            ;;
        --path)
            DEPLOY_PATH="$2"
            shift 2
            ;;
        --key)
            SSH_KEY_PATH="$2"
            shift 2
            ;;
        *)
            echo -e "${RED}未知参数: $1${NC}"
            exit 1
            ;;
    esac
done

# 检查必要参数
if [ -z "$SERVER_HOST" ] || [ -z "$SERVER_USER" ]; then
    echo -e "${RED}错误: 请提供服务器信息${NC}"
    echo "使用方法:"
    echo "  ./deploy.sh --host <服务器IP> --user <用户名> [--port <端口>] [--path <部署路径>] [--key <SSH密钥路径>]"
    echo ""
    echo "示例:"
    echo "  ./deploy.sh --host 47.xxx.xxx.xxx --user root"
    echo "  ./deploy.sh --host 47.xxx.xxx.xxx --user root --port 2222 --path /var/www/ai-bill-backend"
    exit 1
fi

# 构建 SSH 命令
SSH_CMD="ssh"
if [ -n "$SSH_KEY_PATH" ]; then
    SSH_CMD="$SSH_CMD -i $SSH_KEY_PATH"
fi
SSH_CMD="$SSH_CMD -p $SERVER_PORT $SERVER_USER@$SERVER_HOST"

SCP_CMD="scp"
if [ -n "$SSH_KEY_PATH" ]; then
    SCP_CMD="$SCP_CMD -i $SSH_KEY_PATH"
fi
SCP_CMD="$SCP_CMD -P $SERVER_PORT"

echo -e "${GREEN}开始部署到服务器...${NC}"
echo -e "${YELLOW}服务器: $SERVER_USER@$SERVER_HOST:$SERVER_PORT${NC}"
echo -e "${YELLOW}部署路径: $DEPLOY_PATH${NC}"
echo ""

# 步骤1: 测试SSH连接
echo -e "${YELLOW}[1/8] 测试SSH连接...${NC}"
if ! $SSH_CMD "echo 'SSH连接成功'" > /dev/null 2>&1; then
    echo -e "${RED}SSH连接失败，请检查服务器地址、用户名和密码/密钥${NC}"
    exit 1
fi
echo -e "${GREEN}✓ SSH连接成功${NC}"

# 步骤2: 在服务器上创建部署目录
echo -e "${YELLOW}[2/8] 创建部署目录...${NC}"
$SSH_CMD "mkdir -p $DEPLOY_PATH" || exit 1
echo -e "${GREEN}✓ 目录创建成功${NC}"

# 步骤3: 构建项目
echo -e "${YELLOW}[3/8] 构建项目...${NC}"
if ! npm run build; then
    echo -e "${RED}构建失败${NC}"
    exit 1
fi
echo -e "${GREEN}✓ 构建成功${NC}"

# 步骤4: 创建临时打包目录
echo -e "${YELLOW}[4/8] 打包项目文件...${NC}"
TEMP_DIR=$(mktemp -d)
mkdir -p "$TEMP_DIR/ai-bill-backend"

# 复制必要文件
cp -r dist "$TEMP_DIR/ai-bill-backend/"
cp package.json "$TEMP_DIR/ai-bill-backend/"
cp package-lock.json "$TEMP_DIR/ai-bill-backend/" 2>/dev/null || true
cp drizzle.config.ts "$TEMP_DIR/ai-bill-backend/" 2>/dev/null || true
cp tsconfig.json "$TEMP_DIR/ai-bill-backend/" 2>/dev/null || true
cp ecosystem.config.js "$TEMP_DIR/ai-bill-backend/" 2>/dev/null || true

# 复制 .env 文件（如果存在）
if [ -f ".env" ]; then
    cp .env "$TEMP_DIR/ai-bill-backend/" || true
    echo -e "${GREEN}✓ 已包含 .env 文件${NC}"
else
    echo -e "${YELLOW}⚠️  未检测到 .env 文件，部署后请手动在服务器上创建${NC}"
fi

# 打包
cd "$TEMP_DIR"
tar -czf ai-bill-backend.tar.gz ai-bill-backend/
echo -e "${GREEN}✓ 打包完成${NC}"

# 步骤5: 上传文件到服务器
echo -e "${YELLOW}[5/8] 上传文件到服务器...${NC}"
$SCP_CMD -r "$TEMP_DIR/ai-bill-backend.tar.gz" "$SERVER_USER@$SERVER_HOST:$DEPLOY_PATH/" || exit 1
echo -e "${GREEN}✓ 上传成功${NC}"

# 步骤6: 在服务器上解压和安装依赖
echo -e "${YELLOW}[6/8] 在服务器上安装依赖...${NC}"
$SSH_CMD << EOF
cd $DEPLOY_PATH
tar -xzf ai-bill-backend.tar.gz --strip-components=1
rm ai-bill-backend.tar.gz

# 创建日志目录
mkdir -p logs

# 检查 Node.js 是否安装
if ! command -v node &> /dev/null; then
    echo "正在安装 Node.js..."
    curl -fsSL https://rpm.nodesource.com/setup_20.x | bash -
    yum install -y nodejs || apt-get update && apt-get install -y nodejs
fi

# 检查 PM2 是否安装
if ! command -v pm2 &> /dev/null; then
    echo "正在安装 PM2..."
    npm install -g pm2
fi

# 安装项目依赖
echo "正在安装项目依赖..."
npm install --production
EOF

if [ $? -ne 0 ]; then
    echo -e "${RED}服务器端操作失败${NC}"
    rm -rf "$TEMP_DIR"
    exit 1
fi
echo -e "${GREEN}✓ 依赖安装成功${NC}"

# 步骤7: 启动/重启服务
echo -e "${YELLOW}[7/8] 启动服务...${NC}"
$SSH_CMD << EOF
cd $DEPLOY_PATH

# 检查 .env 文件是否存在
if [ -f ".env" ]; then
    echo "✓ .env 文件已就绪"
else
    echo "⚠️  警告: .env 文件不存在！"
    echo "请手动创建 .env 文件，参考 env.example"
fi

# 使用 PM2 管理进程
if pm2 list | grep -q "ai-bill-backend"; then
    echo "重启现有服务..."
    pm2 restart ai-bill-backend
else
    echo "启动新服务..."
    pm2 start ecosystem.config.js
    pm2 save
    pm2 startup
fi
EOF

if [ $? -ne 0 ]; then
    echo -e "${RED}服务启动失败${NC}"
    rm -rf "$TEMP_DIR"
    exit 1
fi
echo -e "${GREEN}✓ 服务启动成功${NC}"

# 步骤8: 显示服务状态
echo -e "${YELLOW}[8/8] 检查服务状态...${NC}"
$SSH_CMD "pm2 status ai-bill-backend"
$SSH_CMD "pm2 logs ai-bill-backend --lines 10 --nostream"

# 清理临时文件
rm -rf "$TEMP_DIR"

echo ""
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}部署完成！${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo -e "服务器地址: ${GREEN}$SERVER_HOST${NC}"
echo -e "部署路径: ${GREEN}$DEPLOY_PATH${NC}"
echo ""
echo -e "${YELLOW}重要提示:${NC}"
echo "1. .env 文件已自动上传到服务器"
echo "2. 请确保防火墙已开放端口（默认8000）"
echo "3. 可以通过以下命令查看日志:"
echo "   $SSH_CMD 'pm2 logs ai-bill-backend'"
echo "4. 可以通过以下命令重启服务:"
echo "   $SSH_CMD 'pm2 restart ai-bill-backend'"

