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

/**
 * 日期工具函数
 * 统一处理日期格式，确保所有日期都精确到天（YYYY-MM-DD）
 * 注意：所有日期都基于中国时间（UTC+8）
 */

// 中国时区偏移（UTC+8，单位：分钟）
const CHINA_TIMEZONE_OFFSET = 8 * 60

/**
 * 将任何日期格式转换为 YYYY-MM-DD 字符串格式（基于中国时间）
 * 支持：Date 对象、字符串（YYYY-MM-DD、ISO 格式等）、时间戳
 */
export const normalizeDateToString = (date: string | Date | number): string => {
    let dateObj: Date
    
    if (typeof date === 'string') {
        // 如果是 YYYY-MM-DD 格式，直接返回
        if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            return date
        }
        // 其他字符串格式，尝试解析为 Date
        dateObj = new Date(date)
    } else if (typeof date === 'number') {
        // 时间戳
        dateObj = new Date(date)
    } else {
        // Date 对象
        dateObj = date
    }
    
    // 验证日期是否有效
    if (isNaN(dateObj.getTime())) {
        throw new Error(`无效的日期格式: ${date}`)
    }
    
    // 转换为中国时间后提取年月日
    // Date 对象内部是 UTC 时间，需要加上时区偏移来获取中国时间
    const chinaTime = new Date(dateObj.getTime() + CHINA_TIMEZONE_OFFSET * 60 * 1000)
    const year = chinaTime.getUTCFullYear()
    const month = String(chinaTime.getUTCMonth() + 1).padStart(2, '0')
    const day = String(chinaTime.getUTCDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
}

/**
 * 统一的日期格式化函数
 * 将任何日期格式转换为 UTC 时间的 Date 对象（中国时间当天的 00:00:00）
 * 日期只精确到天（年月日），不包含时间部分
 * 例如：中国时间 2024-01-15 00:00:00 转换为 UTC 时间 2024-01-14 16:00:00
 */
export const formatDateToUTC = (date: string | Date | number): Date => {
    // 先统一转换为 YYYY-MM-DD 字符串（中国时间）
    const dateStr = normalizeDateToString(date)
    // 使用 +08:00 时区标识，创建中国时间 00:00:00 的 Date 对象
    // Date 对象内部会自动转换为 UTC 时间
    // 中国时间 2024-01-15 00:00:00+08:00 = UTC 时间 2024-01-14 16:00:00
    return new Date(dateStr + 'T00:00:00+08:00')
}

/**
 * 将 Date 对象转换为 YYYY-MM-DD 格式字符串（基于中国时间）
 * 用于返回给前端时统一日期格式
 */
export const formatDateToString = (date: Date): string => {
    // 转换为中国时间后提取年月日
    const chinaTime = new Date(date.getTime() + CHINA_TIMEZONE_OFFSET * 60 * 1000)
    const year = chinaTime.getUTCFullYear()
    const month = String(chinaTime.getUTCMonth() + 1).padStart(2, '0')
    const day = String(chinaTime.getUTCDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
}

/**
 * 获取今天的日期，格式：YYYY-MM-DD（基于中国时间）
 * 日期只精确到天（年月日），不包含时间部分
 * 每次调用都会返回当前日期，而不是模块加载时的日期
 */
export const getTodayDate = (): string => {
    const now = new Date()
    // 转换为中国时间后提取年月日
    const chinaTime = new Date(now.getTime() + CHINA_TIMEZONE_OFFSET * 60 * 1000)
    const year = chinaTime.getUTCFullYear()
    const month = String(chinaTime.getUTCMonth() + 1).padStart(2, '0')
    const day = String(chinaTime.getUTCDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
}

/**
 * 验证日期格式是否为 YYYY-MM-DD
 */
export const validateDateFormat = (dateStr: string): boolean => {
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/
    if (!dateRegex.test(dateStr)) {
        return false
    }
    // 验证日期是否有效
    const date = new Date(dateStr + 'T00:00:00.000Z')
    return date.getUTCFullYear().toString() === dateStr.substring(0, 4) &&
           String(date.getUTCMonth() + 1).padStart(2, '0') === dateStr.substring(5, 7) &&
           String(date.getUTCDate()).padStart(2, '0') === dateStr.substring(8, 10)
}

