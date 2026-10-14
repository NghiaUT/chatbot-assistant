/**
 * Automated Verification Script for Phase 2 Backend (Google Gemini API)
 */
import app from './server/app.js';

const PORT = 3099;

async function runTests() {
  console.log('--- KHỞI ĐỘNG TEST BACKEND PHASE 2 (GEMINI API) ---');
  const server = app.listen(PORT, async () => {
    console.log(`[Test Server] Đang chạy tại http://localhost:${PORT}`);

    let passed = 0;
    let failed = 0;

    async function testCase(name, fn) {
      try {
        await fn();
        console.log(`✅ [PASS] ${name}`);
        passed++;
      } catch (err) {
        console.error(`❌ [FAIL] ${name}: ${err.message}`);
        failed++;
      }
    }

    try {
      // Test 1: Health check
      await testCase('GET /api/health trả về HTTP 200 và status="ok"', async () => {
        const res = await fetch(`http://localhost:${PORT}/api/health`);
        if (res.status !== 200) throw new Error(`Expected status 200, got ${res.status}`);
        const data = await res.json();
        if (data.status !== 'ok') throw new Error(`Expected status="ok", got ${data.status}`);
      });

      // Test 2: Validation - Body rỗng
      await testCase('POST /api/chat chặn body rỗng (HTTP 400)', async () => {
        const res = await fetch(`http://localhost:${PORT}/api/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({}),
        });
        if (res.status !== 400) throw new Error(`Expected status 400, got ${res.status}`);
        const data = await res.json();
        if (data.error.code !== 'INVALID_MESSAGES_FORMAT') throw new Error(`Unexpected code ${data.error.code}`);
      });

      // Test 3: Validation - Messages rỗng
      await testCase('POST /api/chat chặn mảng messages rỗng (HTTP 400)', async () => {
        const res = await fetch(`http://localhost:${PORT}/api/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: [] }),
        });
        if (res.status !== 400) throw new Error(`Expected status 400, got ${res.status}`);
        const data = await res.json();
        if (data.error.code !== 'EMPTY_MESSAGES') throw new Error(`Unexpected code ${data.error.code}`);
      });

      // Test 4: Validation - Role không hợp lệ
      await testCase('POST /api/chat chặn role không hợp lệ (HTTP 400)', async () => {
        const res = await fetch(`http://localhost:${PORT}/api/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: [{ role: 'system', content: 'test' }] }),
        });
        if (res.status !== 400) throw new Error(`Expected status 400, got ${res.status}`);
        const data = await res.json();
        if (data.error.code !== 'INVALID_ROLE') throw new Error(`Unexpected code ${data.error.code}`);
      });

      // Test 5: Validation - Content chỉ chứa khoảng trắng
      await testCase('POST /api/chat chặn content rỗng/khoảng trắng (HTTP 400)', async () => {
        const res = await fetch(`http://localhost:${PORT}/api/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: [{ role: 'user', content: '   ' }] }),
        });
        if (res.status !== 400) throw new Error(`Expected status 400, got ${res.status}`);
        const data = await res.json();
        if (data.error.code !== 'EMPTY_CONTENT') throw new Error(`Unexpected code ${data.error.code}`);
      });

      // Test 6: Validation - Content quá 4000 ký tự
      await testCase('POST /api/chat chặn content vượt quá 4000 ký tự (HTTP 400)', async () => {
        const longText = 'A'.repeat(4001);
        const res = await fetch(`http://localhost:${PORT}/api/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: [{ role: 'user', content: longText }] }),
        });
        if (res.status !== 400) throw new Error(`Expected status 400, got ${res.status}`);
        const data = await res.json();
        if (data.error.code !== 'CONTENT_TOO_LONG') throw new Error(`Unexpected code ${data.error.code}`);
      });

      // Test 7: Xử lý an toàn khi thiếu GEMINI_API_KEY
      await testCase('POST /api/chat xử lý an toàn khi thiếu GEMINI_API_KEY (HTTP 500, không crash server)', async () => {
        // Tạm thời xóa API key nếu có
        const savedGeminiKey = process.env.GEMINI_API_KEY;
        const savedGoogleKey = process.env.GOOGLE_API_KEY;
        delete process.env.GEMINI_API_KEY;
        delete process.env.GOOGLE_API_KEY;

        const res = await fetch(`http://localhost:${PORT}/api/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: [{ role: 'user', content: 'Xin chào AI' }] }),
        });

        // Khôi phục key
        if (savedGeminiKey) process.env.GEMINI_API_KEY = savedGeminiKey;
        if (savedGoogleKey) process.env.GOOGLE_API_KEY = savedGoogleKey;

        if (res.status !== 500) throw new Error(`Expected status 500, got ${res.status}`);
        const data = await res.json();
        if (data.error.code !== 'MISSING_API_KEY') throw new Error(`Unexpected code ${data.error.code}`);
      });

      // Test 8: Endpoint không tồn tại (HTTP 404)
      await testCase('Endpoint không tồn tại trả về HTTP 404', async () => {
        const res = await fetch(`http://localhost:${PORT}/api/not-found-route`);
        if (res.status !== 404) throw new Error(`Expected status 404, got ${res.status}`);
        const data = await res.json();
        if (data.error.code !== 'NOT_FOUND') throw new Error(`Unexpected code ${data.error.code}`);
      });

      console.log(`\n--- KẾT QUẢ: ${passed} PASS, ${failed} FAIL ---`);
    } finally {
      server.close(() => {
        console.log('[Test Server] Đã đóng thành công.');
        process.exit(failed > 0 ? 1 : 0);
      });
    }
  });
}

runTests();
