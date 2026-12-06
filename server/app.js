import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import 'dotenv/config';

import healthRouter from './routes/health.js';
import chatRouter from './routes/chat.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

// Tin cậy proxy (Nginx/Vercel) để lấy đúng IP thật của client cho rate limit & guardrail
app.set('trust proxy', 1);

// Middleware phân tích JSON body
app.use(express.json({ limit: '1mb' }));

// Cấu hình CORS: Chỉ mở khi deploy tách biệt, tránh dùng '*'
const allowedOrigin = process.env.ALLOWED_ORIGIN;
if (allowedOrigin) {
  app.use(
    cors({
      origin: allowedOrigin,
      methods: ['GET', 'POST', 'DELETE'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );
} else {
  // Khi chạy qua Vite proxy hoặc cùng origin, chỉ cho phép localhost
  app.use(
    cors({
      origin: [/^http:\/\/localhost:\d+$/],
      methods: ['GET', 'POST', 'DELETE'],
    })
  );
}

// Cấu hình Rate Limiter cho tạo phiên chat: Tối đa 30 requests / 15 phút theo IP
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

// Rate Limiter riêng cho polling/hủy job: cho phép tần suất cao hơn (1200 req / 15 phút)
const pollLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1200,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      message: 'Tần suất kiểm tra trạng thái phản hồi quá cao. Vui lòng thử lại sau giây lát.',
      code: 'POLL_RATE_LIMIT_EXCEEDED',
    },
  },
});

// Gắn routes
app.use('/api', healthRouter);
app.post('/api/chat', chatLimiter);
app.use('/api/chat/:jobId', pollLimiter);
app.use('/api', chatRouter);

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
