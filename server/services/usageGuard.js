/**
 * Usage Guard - Bảo vệ hạn mức ngày toàn cục & cơ chế cooldown theo IP khi vi phạm guardrail
 * Lưu ý: Lưu trữ trên RAM phù hợp cho Express server chạy một instance (local/VPS).
 * Nếu triển khai multi-instance serverless (như Vercel), cần thay bằng Redis/KV.
 */

const STRIKE_WINDOW_MS = 15 * 60 * 1000; // 15 phút
const COOLDOWN_MS = 10 * 60 * 1000; // 10 phút

function getDailyRequestLimit() {
  const parsed = Number.parseInt(process.env.DAILY_REQUEST_LIMIT, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 500;
}

function getDailyTokenLimit() {
  const parsed = Number.parseInt(process.env.DAILY_TOKEN_LIMIT, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 500000;
}

function getMaxStrikes() {
  const parsed = Number.parseInt(process.env.GUARDRAIL_MAX_STRIKES, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 5;
}

function getTodayUtcKey() {
  return new Date().toISOString().slice(0, 10);
}

let dailyBucket = {
  date: getTodayUtcKey(),
  requests: 0,
  tokens: 0,
};

function syncDailyBucket() {
  const today = getTodayUtcKey();
  if (dailyBucket.date !== today) {
    dailyBucket = {
      date: today,
      requests: 0,
      tokens: 0,
    };
  }
}

const strikeRecords = new Map();

function cleanupStrikeRecords() {
  const now = Date.now();
  for (const [ownerId, rec] of strikeRecords.entries()) {
    const expiredCooldown = !rec.blockedUntil || now >= rec.blockedUntil;
    const expiredWindow = now - rec.lastStrikeAt > STRIKE_WINDOW_MS;
    if (expiredCooldown && expiredWindow) {
      strikeRecords.delete(ownerId);
    }
  }
}

const strikeCleanupTimer = setInterval(cleanupStrikeRecords, 5 * 60 * 1000);
strikeCleanupTimer.unref();

export function getClientIp(req) {
  return String(req?.ip || req?.socket?.remoteAddress || 'unknown').trim() || 'unknown';
}

export function checkDailyBudget() {
  syncDailyBucket();
  const reqLimit = getDailyRequestLimit();
  const tokenLimit = getDailyTokenLimit();

  if (dailyBucket.requests >= reqLimit) {
    return {
      allowed: false,
      reason: 'Hệ thống đã đạt giới hạn lượt hỏi đáp trong ngày. Vui lòng quay lại vào ngày mai.',
    };
  }

  if (dailyBucket.tokens >= tokenLimit) {
    return {
      allowed: false,
      reason: 'Hệ thống đã đạt giới hạn ngân sách xử lý trong ngày. Vui lòng quay lại vào ngày mai.',
    };
  }

  return { allowed: true };
}

export function recordDailyRequest() {
  syncDailyBucket();
  dailyBucket.requests += 1;
}

export function recordTokenUsage(totalTokens) {
  if (typeof totalTokens !== 'number' || !Number.isFinite(totalTokens) || totalTokens <= 0) {
    return;
  }
  syncDailyBucket();
  dailyBucket.tokens += totalTokens;
}

export function checkGuardrailCooldown(ownerId) {
  const rec = strikeRecords.get(ownerId);
  if (!rec) {
    return { blocked: false };
  }

  const now = Date.now();
  if (rec.blockedUntil && now < rec.blockedUntil) {
    return {
      blocked: true,
      retryAfterSec: Math.max(1, Math.ceil((rec.blockedUntil - now) / 1000)),
    };
  }

  if (now - rec.firstStrikeAt > STRIKE_WINDOW_MS) {
    strikeRecords.delete(ownerId);
  }

  return { blocked: false };
}

export function recordGuardrailStrike(ownerId) {
  const now = Date.now();
  const maxStrikes = getMaxStrikes();
  let rec = strikeRecords.get(ownerId);

  if (!rec || now - rec.firstStrikeAt > STRIKE_WINDOW_MS) {
    rec = {
      count: 0,
      firstStrikeAt: now,
      lastStrikeAt: now,
      blockedUntil: 0,
    };
  }

  rec.count += 1;
  rec.lastStrikeAt = now;

  if (rec.count >= maxStrikes) {
    rec.blockedUntil = now + COOLDOWN_MS;
  }

  strikeRecords.set(ownerId, rec);
  return rec;
}
