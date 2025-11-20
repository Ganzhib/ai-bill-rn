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

import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import dotenv from 'dotenv'
import { recordsTable } from './schema';
import { and, eq, gte, lt } from 'drizzle-orm';
import { formatDateToUTC, formatDateToString } from '../utils/date';

dotenv.config();

// 检查 DATABASE_URL 是否有效
const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl || databaseUrl === 'your_database_url_here') {
    console.error('❌ 数据库连接 URL 未配置！');
    console.error('请在 .env 文件中设置有效的 DATABASE_URL');
    console.error('例如: DATABASE_URL=postgresql://username:password@localhost:5432/database_name');
    process.exit(1);
}

// 配置 postgres 连接选项，增加连接超时和重试
const client = postgres(databaseUrl, {
    max: 10, // 最大连接数
    idle_timeout: 20, // 空闲超时时间（秒）
    connect_timeout: 10, // 连接超时时间（秒）
    onnotice: () => {}, // 忽略通知
});

const db = drizzle({ client });

export default db;

export const createRecord = async (userId: string, amount: number, title: string, date: string | Date | number) => {
    // 统一日期格式：任何格式都会先转换为 YYYY-MM-DD（中国时间），再转为 UTC Date 对象
    // 例如：中国时间 2024-01-15 00:00:00 会存储为 UTC 时间 2024-01-14 16:00:00
    const dateObj = formatDateToUTC(date)
    const amountInCents = amount * 100
    
    try {
        const record = await db.insert(recordsTable).values({
            userId,
            amount: amountInCents,
            title,
            date: dateObj, // 数据库中存储为 timestamp（中国时间 00:00:00 对应的 UTC 时间）
        })
        return record
    } catch (error) {
        console.error('保存记录失败:', error)
        return null
    }
}

export const getRecords = async (userId: string, date: string) => {
    // date 格式: YYYY-MM-DD（中国时间，支持其他格式，会统一转换为 YYYY-MM-DD）
    // 统一转换为 UTC Date 对象（中国时间当天的 00:00:00 对应的 UTC 时间），与 createRecord 保存时的格式一致
    const dateObj = formatDateToUTC(date)
    const nextDayObj = new Date(dateObj)
    nextDayObj.setUTCDate(nextDayObj.getUTCDate() + 1) // 下一天（中国时间）对应的 UTC 时间
    
    try {
        // 使用范围查询确保能匹配到当天的所有记录（基于中国时间）
        // >= 中国时间当天的 00:00:00 对应的 UTC 时间，< 下一天 00:00:00 对应的 UTC 时间
        let records = await db.select().from(recordsTable).where(
            and(
                eq(recordsTable.userId, userId),
                gte(recordsTable.date, dateObj),      // >= 中国时间当天 00:00:00 的 UTC 时间
                lt(recordsTable.date, nextDayObj)     // < 下一天 00:00:00 的 UTC 时间（即查询当天）
            )
        )
        // 金额从分转换为元，日期格式化为 YYYY-MM-DD（只显示日期部分，不包含时间）
        records.forEach(record => {
            record.amount = record.amount / 100
            // 将 Date 对象转换为 YYYY-MM-DD 字符串格式（精确到天）
            if (record.date instanceof Date) {
                (record as any).date = formatDateToString(record.date)
            }
        })
        return records
    } catch (error) {
        console.error('查询记录失败:', error)
        return []
    }
}