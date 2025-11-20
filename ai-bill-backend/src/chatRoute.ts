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

import { createDeepSeek } from '@ai-sdk/deepseek';
import { generateText, streamText } from 'ai';
import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import { createRecord } from './db';
import { authMiddleware } from './auth.middleware';
import { getTodayDate, validateDateFormat } from './utils/date';
dotenv.config();

export const chatRoutes = express.Router();

const deepSeek = createDeepSeek({
    apiKey: process.env.DEEPSEEK_API_KEY,
});


/**
 * @swagger
 * /chat:
 *   post:
 *     summary: 发送聊天消息并处理账单记录
 *     description: 发送消息给 AI，如果消息包含账单信息则自动解析并保存到数据库
 *     tags: [Chat]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ChatRequest'
 *     responses:
 *       200:
 *         description: 成功处理请求
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ChatResponse'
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
chatRoutes.post('/', authMiddleware, async (req: Request, res: Response) => {
    const {messages} = req.body
    // 从认证中间件获取用户 ID
    const userId = (req as any).user?.id
    
    if (!userId) {
        res.status(401).json({
            error: 'Unauthorized',
            message: '无法获取用户信息'
        })
        return
    }

    // 每次请求时动态获取今天的日期
    const today = getTodayDate()
    const prompt = `请你分析一下我的输入,如果是消费或者支出记录,则按照json格式返回,不然正常返回。格式如下 : {"amount": 1000, "title": "others", "date": "2024-01-01"}, 规则是: 1.如果是消费,则amount是负数,如果是收入,则amount是正数, 2. 如果是支出,则title是消费的商品或者服务,如果是收入,则title是收入的来源,如果分析不出来,则填others 3.今天是${today},如果能分析出日期,则date是日期(格式必须是YYYY-MM-DD),否则为今天(${today})`
    
    let resJson = {
        text: '',
        records: null
    }

    try {
        const {text} = await generateText({
            model: deepSeek('deepseek-chat'),
            system: prompt,
            messages: messages
        });
        const record = parseResult(text)
        
        if (record) {
            // 验证和规范化日期格式（只精确到天，格式：YYYY-MM-DD）
            if (!validateDateFormat(record.date)) {
                console.warn('AI返回的日期格式无效:', record.date, '使用今天的日期:', today)
                record.date = today
            }
            
            // save to db 
            console.log('record: ' + JSON.stringify(record));
            await createRecord(userId, record.amount, record.title, record.date)
            resJson.records = record
        } else {
            resJson.text = text
        }
        
        res.status(200).json(resJson)
        return
    } catch (error) {
        console.error('处理聊天请求失败:', error)
        res.status(500).json({
            error: 'Internal Server Error',
            message: error instanceof Error ? error.message : 'Unknown error'
        })
        return
    }
})

const parseResult = (result: string) => {
    try {
        // 清理一下可能存在的Markdown格式
        let cleanResult = result.trim()
        // 移除可能的代码块标记
        cleanResult = cleanResult.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
        
        // 尝试提取 JSON 对象（可能包含在文本中）
        const jsonMatch = cleanResult.match(/\{[\s\S]*\}/)
        if (jsonMatch) {
            cleanResult = jsonMatch[0]
        }
        
        const parsedResult = JSON.parse(cleanResult)
        
        // 验证必要字段是否存在
        if (parsedResult.amount !== undefined && parsedResult.title && parsedResult.date) {
            // 确保日期是字符串格式
            if (typeof parsedResult.date !== 'string') {
                parsedResult.date = String(parsedResult.date)
            }
            return parsedResult
        } else {
            return null
        }
    } catch (error) {
        console.error('解析AI响应失败:', error, '原始内容:', result.substring(0, 200))
        return null
    }
}