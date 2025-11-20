#!/bin/bash

################################################################################
# 后端部署脚本
# 
# 功能说明：
#   自动化部署 ai-bill-backend 项目到远程服务器
#   包括：构建、打包、上传、安装依赖、启动服务等完整流程
#
# 使用方法：
#   ./scripts/deploy_backend.sh --host <服务器IP> --user <用户名> [其他选项]
#
# 参数说明：
#   --host    : 服务器IP地址（必需）
#   --user    : SSH用户名（必需）
#   --port    : SSH端口，默认22（可选）
#   --path    : 服务器部署路径，默认/var/www/ai-bill-backend（可选）
#   --key     : SSH私钥路径，用于密钥认证（可选）
#
# 示例：
#   ./scripts/deploy_backend.sh --host 47.xxx.xxx.xxx --user root
#   ./scripts/deploy_backend.sh --host 47.xxx.xxx.xxx --user root --port 2222
################################################################################

# ============================================================================
# 颜色输出配置
# ============================================================================
# 定义终端颜色代码，用于美化输出信息
RED='\033[0;31m'      # 红色，用于错误信息
GREEN='\033[0;32m'    # 绿色，用于成功信息
YELLOW='\033[1;33m'   # 黄色，用于警告和提示信息
NC='\033[0m'          # No Color，重置颜色

# ============================================================================
# 路径配置
# ============================================================================
# 获取脚本所在目录（scripts目录）
# ${BASH_SOURCE[0]} 是当前脚本的路径
# dirname 获取目录路径，cd 切换到该目录，pwd 获取绝对路径
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# 计算项目根目录（scripts的父目录）
# 通过 .. 回到上一级目录，即项目根目录
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

# ai-bill-backend 目录路径
# 项目根目录下的 ai-bill-backend 子目录
BACKEND_DIR="$PROJECT_ROOT/ai-bill-backend"

# ============================================================================
# 服务器配置变量（默认值，可通过命令行参数覆盖）
# ============================================================================
SERVER_HOST=""              # 服务器IP地址，例如: 47.xxx.xxx.xxx
SERVER_USER=""              # SSH用户名，例如: root
SERVER_PORT="22"            # SSH端口，默认22（标准SSH端口）
DEPLOY_PATH="/var/www/ai-bill-backend"  # 服务器上的部署路径
SSH_KEY_PATH=""             # SSH私钥路径（可选，如果不使用密码登录）

# ============================================================================
# 命令行参数解析
# ============================================================================
# 使用 while 循环遍历所有命令行参数
# $# 表示参数个数，$@ 表示所有参数
while [[ $# -gt 0 ]]; do
    case $1 in
        --host)
            # 设置服务器IP地址
            SERVER_HOST="$2"
            shift 2  # 跳过参数名和参数值
            ;;
        --user)
            # 设置SSH用户名
            SERVER_USER="$2"
            shift 2
            ;;
        --port)
            # 设置SSH端口
            SERVER_PORT="$2"
            shift 2
            ;;
        --path)
            # 设置服务器部署路径
            DEPLOY_PATH="$2"
            shift 2
            ;;
        --key)
            # 设置SSH私钥路径
            SSH_KEY_PATH="$2"
            shift 2
            ;;
        *)
            # 未知参数，显示错误并退出
            echo -e "${RED}未知参数: $1${NC}"
            exit 1
            ;;
    esac
done

# ============================================================================
# 参数验证
# ============================================================================
# 检查必要参数是否已提供
# -z 检查变量是否为空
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

# ============================================================================
# 构建 SSH 和 SCP 命令
# ============================================================================
# 构建 SSH 命令字符串
# 如果提供了SSH密钥路径，则使用 -i 参数指定密钥
SSH_CMD="ssh"
if [ -n "$SSH_KEY_PATH" ]; then
    # -n 检查变量是否非空
    # -i 指定SSH私钥文件
    SSH_CMD="$SSH_CMD -i $SSH_KEY_PATH"
fi
# 添加端口和连接信息
# -p 指定SSH端口
SSH_CMD="$SSH_CMD -p $SERVER_PORT $SERVER_USER@$SERVER_HOST"

# 构建 SCP 命令字符串（用于文件传输）
SCP_CMD="scp"
if [ -n "$SSH_KEY_PATH" ]; then
    # SCP 也使用 -i 参数指定密钥
    SCP_CMD="$SCP_CMD -i $SSH_KEY_PATH"
fi
# SCP 使用 -P 指定端口（注意是大写P，与SSH不同）
SCP_CMD="$SCP_CMD -P $SERVER_PORT"

# ============================================================================
# 部署开始提示
# ============================================================================
echo -e "${GREEN}开始部署到服务器...${NC}"
echo -e "${YELLOW}服务器: $SERVER_USER@$SERVER_HOST:$SERVER_PORT${NC}"
echo -e "${YELLOW}部署路径: $DEPLOY_PATH${NC}"
echo ""

# ============================================================================
# 步骤1: 测试SSH连接
# ============================================================================
# 在开始部署前，先测试SSH连接是否正常
# 这样可以提前发现连接问题，避免后续步骤浪费时间
echo -e "${YELLOW}[1/8] 测试SSH连接...${NC}"
# 执行一个简单的SSH命令测试连接
# > /dev/null 2>&1 将输出重定向到空设备，不显示输出
# ! 取反，如果连接失败则执行if块
if ! $SSH_CMD "echo 'SSH连接成功'" > /dev/null 2>&1; then
    echo -e "${RED}SSH连接失败，请检查服务器地址、用户名和密码/密钥${NC}"
    exit 1
fi
echo -e "${GREEN}✓ SSH连接成功${NC}"

# ============================================================================
# 步骤2: 在服务器上创建部署目录
# ============================================================================
# 确保服务器上存在部署目录
# mkdir -p 如果目录不存在则创建，如果已存在则不报错
echo -e "${YELLOW}[2/8] 创建部署目录...${NC}"
# 通过SSH在远程服务器执行mkdir命令
# || exit 1 表示如果命令失败则退出脚本
$SSH_CMD "mkdir -p $DEPLOY_PATH" || exit 1
echo -e "${GREEN}✓ 目录创建成功${NC}"

# ============================================================================
# 步骤3: 构建项目
# ============================================================================
# 在本地构建TypeScript项目，生成dist目录
echo -e "${YELLOW}[3/8] 构建项目...${NC}"
# 切换到backend目录
cd "$BACKEND_DIR" || exit 1
# 执行npm构建命令（通常在package.json中定义为build脚本）
# 如果构建失败，显示错误并退出
if ! npm run build; then
    echo -e "${RED}构建失败${NC}"
    exit 1
fi
echo -e "${GREEN}✓ 构建成功${NC}"

# ============================================================================
# 步骤4: 打包项目文件
# ============================================================================
# 将构建后的文件和配置文件打包成tar.gz压缩包
echo -e "${YELLOW}[4/8] 打包项目文件...${NC}"

# 创建临时目录用于打包
# mktemp -d 创建一个临时目录，系统会自动分配唯一路径
TEMP_DIR=$(mktemp -d)
# 在临时目录中创建项目目录结构
mkdir -p "$TEMP_DIR/ai-bill-backend"

# 确保在 backend 目录下复制文件
# 这样可以确保使用正确的相对路径
cd "$BACKEND_DIR" || exit 1

# 复制必要文件到临时目录
# dist 目录：构建后的JavaScript文件
cp -r dist "$TEMP_DIR/ai-bill-backend/"
# package.json：项目依赖和脚本配置
cp package.json "$TEMP_DIR/ai-bill-backend/"
# package-lock.json：锁定依赖版本（如果存在）
# 2>/dev/null 将错误输出重定向到空设备
# || true 确保即使文件不存在也不报错
cp package-lock.json "$TEMP_DIR/ai-bill-backend/" 2>/dev/null || true
# drizzle.config.ts：数据库配置
cp drizzle.config.ts "$TEMP_DIR/ai-bill-backend/" 2>/dev/null || true
# tsconfig.json：TypeScript配置（可能用于类型检查）
cp tsconfig.json "$TEMP_DIR/ai-bill-backend/" 2>/dev/null || true
# ecosystem.config.js：PM2进程管理配置
cp ecosystem.config.js "$TEMP_DIR/ai-bill-backend/" 2>/dev/null || true

# 复制 .env 文件（如果存在）
# .env 文件包含敏感的环境变量，需要单独处理
if [ -f ".env" ]; then
    # 如果.env文件存在，复制到打包目录
    cp .env "$TEMP_DIR/ai-bill-backend/" || true
    echo -e "${GREEN}✓ 已包含 .env 文件${NC}"
else
    # 如果不存在，提示用户需要手动创建
    echo -e "${YELLOW}⚠️  未检测到 .env 文件，部署后请手动在服务器上创建${NC}"
fi

# 打包成tar.gz压缩文件
# 切换到临时目录
cd "$TEMP_DIR"
# tar -czf 创建gzip压缩的tar归档文件
# -c: 创建归档
# -z: 使用gzip压缩
# -f: 指定文件名
tar -czf ai-bill-backend.tar.gz ai-bill-backend/
echo -e "${GREEN}✓ 打包完成${NC}"

# ============================================================================
# 步骤5: 上传文件到服务器
# ============================================================================
# 使用SCP将打包好的文件上传到服务器
echo -e "${YELLOW}[5/8] 上传文件到服务器...${NC}"
# SCP命令上传文件
# -r: 递归复制（虽然这里只是单个文件，但保留参数）
# 如果上传失败则退出
$SCP_CMD -r "$TEMP_DIR/ai-bill-backend.tar.gz" "$SERVER_USER@$SERVER_HOST:$DEPLOY_PATH/" || exit 1
echo -e "${GREEN}✓ 上传成功${NC}"

# ============================================================================
# 步骤6: 在服务器上解压和安装依赖
# ============================================================================
# 通过SSH在远程服务器上执行一系列操作
echo -e "${YELLOW}[6/8] 在服务器上安装依赖...${NC}"
# 使用heredoc（<< EOF）将多行命令发送到远程服务器执行
$SSH_CMD << EOF
# 切换到部署目录
cd $DEPLOY_PATH

# 解压上传的压缩包
# tar -xzf: 解压gzip压缩的tar文件
# --strip-components=1: 解压时去掉第一层目录（ai-bill-backend），直接解压到当前目录
tar -xzf ai-bill-backend.tar.gz --strip-components=1
# 删除压缩包，节省空间
rm ai-bill-backend.tar.gz

# 创建日志目录
# PM2和应用程序可能需要日志目录
mkdir -p logs

# 检查 Node.js 是否安装
# command -v 检查命令是否存在
# &> /dev/null 将输出重定向到空设备
if ! command -v node &> /dev/null; then
    echo "正在安装 Node.js..."
    # 使用NodeSource的安装脚本安装Node.js 20.x
    curl -fsSL https://rpm.nodesource.com/setup_20.x | bash -
    # 根据系统类型安装（yum用于CentOS/RHEL，apt-get用于Debian/Ubuntu）
    yum install -y nodejs || apt-get update && apt-get install -y nodejs
fi

# 检查 PM2 是否安装
# PM2是Node.js进程管理器，用于保持应用运行
if ! command -v pm2 &> /dev/null; then
    echo "正在安装 PM2..."
    # 全局安装PM2
    npm install -g pm2
fi

# 安装项目依赖
# --production: 只安装生产环境依赖，不安装devDependencies
echo "正在安装项目依赖..."
npm install --production
EOF

# 检查上一步SSH命令的执行结果
# $? 是上一个命令的退出状态码，0表示成功
if [ $? -ne 0 ]; then
    echo -e "${RED}服务器端操作失败${NC}"
    # 清理临时文件
    rm -rf "$TEMP_DIR"
    exit 1
fi
echo -e "${GREEN}✓ 依赖安装成功${NC}"

# ============================================================================
# 步骤7: 启动/重启服务
# ============================================================================
# 使用PM2启动或重启应用服务
echo -e "${YELLOW}[7/8] 启动服务...${NC}"
$SSH_CMD << EOF
# 切换到部署目录
cd $DEPLOY_PATH

# 检查 .env 文件是否存在
# 环境变量文件对应用运行至关重要
if [ -f ".env" ]; then
    echo "✓ .env 文件已就绪"
else
    echo "⚠️  警告: .env 文件不存在！"
    echo "请手动创建 .env 文件，参考 env.example"
fi

# 使用 PM2 管理进程
# pm2 list 列出所有PM2管理的进程
# grep -q 静默搜索，只返回状态码
if pm2 list | grep -q "ai-bill-backend"; then
    # 如果服务已存在，则重启
    echo "重启现有服务..."
    pm2 restart ai-bill-backend
else
    # 如果服务不存在，则启动新服务
    echo "启动新服务..."
    # 使用ecosystem.config.js配置文件启动
    pm2 start ecosystem.config.js
    # 保存PM2进程列表，确保重启后自动启动
    pm2 save
    # 设置PM2开机自启动
    pm2 startup
fi
EOF

# 检查服务启动是否成功
if [ $? -ne 0 ]; then
    echo -e "${RED}服务启动失败${NC}"
    # 清理临时文件
    rm -rf "$TEMP_DIR"
    exit 1
fi
echo -e "${GREEN}✓ 服务启动成功${NC}"

# ============================================================================
# 步骤8: 显示服务状态
# ============================================================================
# 显示PM2管理的服务状态和最近的日志
echo -e "${YELLOW}[8/8] 检查服务状态...${NC}"
# 显示服务状态（运行中、已停止等）
$SSH_CMD "pm2 status ai-bill-backend"
# 显示最近10行日志
# --lines 10: 显示10行
# --nostream: 不持续输出，只显示一次
$SSH_CMD "pm2 logs ai-bill-backend --lines 10 --nostream"

# ============================================================================
# 清理临时文件
# ============================================================================
# 删除本地临时打包目录
# 释放磁盘空间
rm -rf "$TEMP_DIR"

# ============================================================================
# 部署完成提示
# ============================================================================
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
