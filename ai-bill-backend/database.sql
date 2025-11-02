-- =============================================
-- AI Bill 数据库 SQL 脚本
-- 基于 Drizzle ORM schema.ts 生成
-- =============================================

-- 1. 创建表结构
-- =============================================
-- 创建用户表
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password TEXT NOT NULL,  -- 存储加密后的密码
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 创建记录表
CREATE TABLE records (
    id SERIAL PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL,
    amount INTEGER NOT NULL,  -- 金额以分为单位存储
    title VARCHAR(255) NOT NULL,
    date TIMESTAMP NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 2. 创建索引以提高查询性能
-- =============================================
-- 用户表索引
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);

-- 记录表索引
CREATE INDEX idx_records_user_id ON records(user_id);
CREATE INDEX idx_records_date ON records(date);
CREATE INDEX idx_records_user_date ON records(user_id, date);

-- 3. 插入记录示例 (INSERT)
-- =============================================
-- 插入单条记录
INSERT INTO records (user_id, amount, title, date, created_at)
VALUES ('user123', 1500, '午餐', '2024-01-15 12:00:00', NOW());

-- 批量插入记录
INSERT INTO records (user_id, amount, title, date, created_at)
VALUES 
    ('user123', 2500, '晚餐', '2024-01-15 18:00:00', NOW()),
    ('user123', 800, '咖啡', '2024-01-15 10:00:00', NOW()),
    ('user456', 1200, '早餐', '2024-01-15 08:00:00', NOW());

