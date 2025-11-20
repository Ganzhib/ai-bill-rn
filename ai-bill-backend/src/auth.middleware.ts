/**
 * Copyright (c) 2025 甘智斌
 * 
 * Shadow-Time (流影时光) is licensed under Mulan PSL v2.
 * You can use this software according to the terms and conditions of the Mulan PSL v2.
 * You may obtain a copy of Mulan PSL v2 at:
 *         http://license.coscl.org.cn/MulanPSL2
 * 
 * THIS SOFTWARE IS PROVIDED ON AN "AS IS" BASIS, WITHOUT WARRANTIES OF ANY KIND,
 * EITHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO NON-INFRINGEMENT,
 * MERCHANTABILITY OR FIT FOR A PARTICULAR PURPOSE.
 * See the Mulan PSL v2 for more details.
 * 
 * @fileoverview [Brief description of this file]
 * @author 甘智斌
 * @created 2025
 */

import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import path from 'path';

// 确保加载 .env 文件（从项目根目录）
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

// 从环境变量获取 Supabase JWT Secret
// 在 Supabase Dashboard -> Settings -> API -> JWT Secret 中可以找到
const SUPABASE_JWT_SECRET = process.env.SUPABASE_JWT_SECRET || '';

// 启动时检查配置
if (!SUPABASE_JWT_SECRET) {
  console.warn('⚠️  警告：SUPABASE_JWT_SECRET 未配置！');
  console.warn('📝 请在 ai-bill-backend/.env 文件中添加：');
  console.warn('   SUPABASE_JWT_SECRET=your_jwt_secret_here');
  console.warn('🔗 获取方式：Supabase Dashboard -> Settings -> API -> JWT Secret');
  console.warn('');
}

interface SupabaseJWTPayload {
  sub: string; // user ID
  email?: string;
  role?: string;
  exp: number;
  iat: number;
}

// 验证 Supabase JWT Token
const verifySupabaseToken = (token: string): SupabaseJWTPayload | null => {
  try {
    if (!SUPABASE_JWT_SECRET) {
      console.warn('⚠️ SUPABASE_JWT_SECRET 未配置，跳过 Token 验证');
      return null;
    }

    // 验证 JWT Token
    const decoded = jwt.verify(token, SUPABASE_JWT_SECRET) as SupabaseJWTPayload;
    return decoded;
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      console.error('JWT 验证失败:', error.message);
    } else if (error instanceof jwt.TokenExpiredError) {
      console.error('JWT Token 已过期');
    } else {
      console.error('Token 验证错误:', error);
    }
    return null;
  }
};

export const authMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  // 从 Authorization header 获取 Token
  const authHeader = req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      error: 'Unauthorized',
      message: '缺少或无效的 Authorization header'
    });
    return;
  }

  const token = authHeader.replace('Bearer ', '');

  try {
    // 验证 Supabase JWT Token
    const decoded = verifySupabaseToken(token);

    if (!decoded) {
      res.status(401).json({
        error: 'Unauthorized',
        message: 'Token 验证失败'
      });
      return;
    }

    // 将用户信息附加到 request 对象
    (req as any).user = {
      id: decoded.sub,
      email: decoded.email,
      role: decoded.role,
    };

    // 如果请求体中有 user_id，验证是否匹配
    const { user_id } = req.body;
    if (user_id && user_id !== decoded.sub) {
      res.status(403).json({
        error: 'Forbidden',
        message: '用户 ID 不匹配'
      });
      return;
    }

    next();
  } catch (error) {
    console.error('认证中间件错误:', error);
    res.status(401).json({
      error: 'Unauthorized',
      message: error instanceof Error ? error.message : '认证失败'
    });
    return;
  }
};