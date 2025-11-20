#!/usr/bin/env node

/**
 * 自动为源代码文件添加版权声明
 * 使用方法: node scripts/add-copyright.js [目录路径]
 */

const fs = require('fs');
const path = require('path');

// 版权声明模板
const COPYRIGHT_HEADER = `/**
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
`;

// 需要处理的文件扩展名
const FILE_EXTENSIONS = ['.ts', '.tsx', '.js', '.jsx', '.py', '.java', '.cpp', '.c', '.h'];

// 需要跳过的目录（支持完整路径或目录名）
const SKIP_DIRS = [
  'node_modules',
  '.git',
  'dist',
  'build',
  '.next',
  '.expo',
  'coverage',
  '.vscode',
  '.idea',
  'uploads',
  'temp',
  'tmp',
  'cache',
  '.cache'
];

// 需要跳过的文件
const SKIP_FILES = ['package-lock.json', 'yarn.lock', 'pnpm-lock.yaml', '.DS_Store', 'Thumbs.db'];

/**
 * 检查文件是否已有版权声明
 */
function hasCopyrightHeader(content) {
  return content.includes('Copyright (c)') || content.includes('Copyright(c)');
}

/**
 * 检查文件是否应该被处理
 */
function shouldProcessFile(filePath) {
  const ext = path.extname(filePath);
  const basename = path.basename(filePath);
  
  if (!FILE_EXTENSIONS.includes(ext)) {
    return false;
  }
  
  if (SKIP_FILES.includes(basename)) {
    return false;
  }
  
  return true;
}

/**
 * 处理单个文件
 */
function processFile(filePath) {
  try {
    let content = fs.readFileSync(filePath, 'utf8');
    
    // 如果已有版权声明，跳过
    if (hasCopyrightHeader(content)) {
      return 'skipped';
    }
    
    // 添加版权声明
    const newContent = COPYRIGHT_HEADER + '\n' + content;
    fs.writeFileSync(filePath, newContent, 'utf8');
    const relativePath = path.relative(process.cwd(), filePath);
    console.log(`✅ 已添加: ${relativePath}`);
    return true;
  } catch (error) {
    console.error(`❌ 处理失败 ${filePath}:`, error.message);
    return 'error';
  }
}

/**
 * 检查路径是否应该被跳过
 */
function shouldSkipPath(filePath, rootDir) {
  const relativePath = path.relative(rootDir, filePath);
  const pathParts = relativePath.split(path.sep);
  
  // 检查路径的任何部分是否在跳过列表中
  for (const part of pathParts) {
    if (SKIP_DIRS.includes(part)) {
      return true;
    }
  }
  
  // 检查完整路径是否包含跳过目录
  const normalizedPath = relativePath.replace(/\\/g, '/');
  for (const skipDir of SKIP_DIRS) {
    if (normalizedPath.includes(`/${skipDir}/`) || normalizedPath.startsWith(`${skipDir}/`)) {
      return true;
    }
  }
  
  return false;
}

/**
 * 递归处理目录
 */
function processDirectory(dirPath, rootDir, stats = { processed: 0, skipped: 0, errors: 0 }) {
  const fullPath = path.resolve(dirPath);
  
  try {
    const pathStats = fs.statSync(fullPath);
    
    if (!pathStats.isDirectory()) {
      if (shouldProcessFile(fullPath) && !shouldSkipPath(fullPath, rootDir)) {
        const result = processFile(fullPath);
        if (result === true) {
          stats.processed++;
        } else if (result === 'skipped') {
          stats.skipped++;
        } else if (result === 'error') {
          stats.errors++;
        }
      }
      return stats;
    }
    
    // 如果是目录，检查是否应该跳过
    if (shouldSkipPath(fullPath, rootDir)) {
      return stats;
    }
    
    const entries = fs.readdirSync(fullPath);
    
    for (const entry of entries) {
      const entryPath = path.join(fullPath, entry);
      processDirectory(entryPath, rootDir, stats);
    }
  } catch (error) {
    console.error(`❌ 访问路径失败 ${fullPath}:`, error.message);
    stats.errors++;
  }
  
  return stats;
}

// 主函数
function main() {
  // 默认从项目根目录开始（脚本所在目录的上一级）
  // 如果提供了参数，使用参数指定的目录
  let targetDir = process.argv[2];
  
  if (!targetDir) {
    // 获取脚本所在目录的父目录（项目根目录）
    const scriptDir = path.dirname(__filename);
    targetDir = path.resolve(scriptDir, '..');
  } else {
    targetDir = path.resolve(targetDir);
  }
  
  console.log('🚀 开始为源代码文件添加版权声明...\n');
  console.log(`📁 目标目录: ${targetDir}\n`);
  console.log(`📋 将处理以下类型的文件: ${FILE_EXTENSIONS.join(', ')}\n`);
  console.log(`⏭️  将跳过以下目录: ${SKIP_DIRS.join(', ')}\n`);
  console.log('─'.repeat(60) + '\n');
  
  if (!fs.existsSync(targetDir)) {
    console.error(`❌ 目录不存在: ${targetDir}`);
    process.exit(1);
  }
  
  const stats = {
    processed: 0,
    skipped: 0,
    errors: 0
  };
  
  processDirectory(targetDir, targetDir, stats);
  
  console.log('\n' + '─'.repeat(60));
  console.log('\n✨ 处理完成！');
  console.log(`\n📊 统计信息:`);
  console.log(`   ✅ 已添加版权声明: ${stats.processed} 个文件`);
  console.log(`   ⏭️  已跳过 (已有版权声明): ${stats.skipped} 个文件`);
  if (stats.errors > 0) {
    console.log(`   ❌ 处理失败: ${stats.errors} 个文件`);
  }
  console.log('\n💡 提示:');
  console.log('   - 请检查并更新 @fileoverview 描述');
  console.log('   - 根据需要调整版权年份');
}

if (require.main === module) {
  main();
}

module.exports = { processFile, processDirectory, shouldSkipPath };

