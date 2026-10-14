import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import 'dotenv/config';

import healthRouter from './routes/health.js';
import chatRouter from './routes/chat.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

// Middleware phân tích JSON body
app.use(express.json({ limit: '1mb' }));

// Cấu hình CORS: Chỉ mở khi deploy tách biệt, tránh dùng '*'
const allowedOrigin = process.env.ALLOWED_ORIGIN;
if (allowedOrigin) {
  app.use(
    cors({
      origin: allowedOrigin,
      methods: ['GET', 'POST'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );
} else {
  // Khi chạy qua Vite proxy hoặc cùng origin, chỉ cho phép localhost
  app.use(
    cors({
      origin: [/^http:\/\/localhost:\d+$/],
      methods: ['GET', 'POST'],
    })
  );
}

// Cấu hình Rate Limiter cho chat: Tối đa 30 requests / 15 phút theo IP
const chatLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 phút
  max: 30, // Tối đa 30 requests mỗi IP
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      message: 'Bạn đã gửi quá nhiều yêu cầu trong thời gian ngắn (Rate Limit). Vui lòng thử lại sau ít phút.',
      code: 'CLIENT_RATE_LIMIT_EXCEEDED',
    },
  },
});

// Gắn routes
app.use('/api', healthRouter);
app.use('/api', chatLimiter, chatRouter);

// Middleware bắt route không tồn tại
app.use('/api', (req, res) => {
  res.status(404).json({
    error: {
      message: `Endpoint ${req.method} ${req.originalUrl} không tồn tại.`,
      code: 'NOT_FOUND',
    },
  });
});

// Middleware xử lý lỗi tập trung
app.use(errorHandler);

export default app;
