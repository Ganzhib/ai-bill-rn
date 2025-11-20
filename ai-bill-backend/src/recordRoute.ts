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

import express from 'express'
import { getRecords } from './db'
import { authMiddleware } from './auth.middleware'

export const recordRoute = express.Router()

/**
 * @swagger
 * /records:
 *   post:
 *     summary: 获取用户账单记录
 *     description: 根据用户ID和日期获取账单记录列表
 *     tags: [Records]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RecordRequest'
 *     responses:
 *       200:
 *         description: 成功获取记录列表
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: string
 *                   amount:
 *                     type: number
 *                   title:
 *                     type: string
 *                   date:
 *                     type: string
 *                     format: date
 *                   user_id:
 *                     type: string
 *       401:
 *         description: 未授权访问
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: 服务器内部错误
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
recordRoute.post('/', authMiddleware, async (req, res) => {
  const { date } = req.body
  // 从认证中间件获取用户 ID
  const userId = (req as any).user?.id
  // date 格式 YYYY-MM-DD
  try {
    if (!userId) {
      res.status(401).json({
        error: 'Unauthorized',
        message: '无法获取用户信息'
      })
      return
    }

    if (!date) {
      res.status(400).json({
        error: 'Missing required field: date'
      })
      return
    }

    const records = await getRecords(userId, date)
    console.log('records: ' + JSON.stringify(records));
    res.status(200).json(records || [])

  } catch (error) {
    console.error('获取记录失败:', error)
    res.status(500).json({
      error: 'Internal Server Error',
      message: error instanceof Error ? error.message : 'Unknown error'
    })
  }
})