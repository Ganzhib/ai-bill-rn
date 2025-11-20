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

import express, { Request, Response , Application } from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './src/swagger';
import { chatRoutes } from './src/chatRoute';
import { recordRoute } from './src/recordRoute';
//For env File 
dotenv.config();

const app: Application = express();
const port = Number(process.env.PORT) || 8000;

app.use(cors());
app.use(express.json());

// Swagger 文档
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// 根路径重定向到 API 文档
app.get('/', (req: Request, res: Response) => {
  res.redirect('/api-docs');
});

// API 路由
app.use('/chat', chatRoutes);
app.use('/records', recordRoute);

app.listen(port, '0.0.0.0', () => {
  console.log(`Server is Fire at http://0.0.0.0:${port}`);
  console.log(`Swagger Docs: http://0.0.0.0:${port}/api-docs`);
});