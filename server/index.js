import app from './app.js';

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`[Backend Server] Đang chạy tại http://localhost:${PORT}`);
  console.log(`[Backend Server] Health check: http://localhost:${PORT}/api/health`);
  console.log(`[Backend Server] Chat endpoint: http://localhost:${PORT}/api/chat`);
});
