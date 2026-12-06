/**
 * Server-managed Conversation Store - Lưu lịch sử hội thoại phía server
 * Giúp ngăn client giả mạo lịch sử assistant để jailbreak hoặc nhồi ngữ cảnh quá dài.
 * Lưu ý: Lưu trữ trên RAM phù hợp cho Express server chạy một instance (local/VPS).
 * Nếu triển khai multi-instance serverless (như Vercel), cần thay bằng Redis/KV.
 */

const conversations = new Map();

const MAX_TURNS_PER_CONVERSATION = 16; // Tối đa 8 cặp hỏi-đáp gần nhất
const MAX_TOTAL_CONTEXT_CHARS = 12000;
const CONV_TTL_MS = 30 * 60 * 1000; // 30 phút
const MAX_CONVERSATIONS = 500;
const CLEANUP_INTERVAL_MS = 60 * 1000;

function makeKey(ownerId, conversationId) {
  const safeOwner = ownerId || 'anonymous';
  const safeConv = conversationId || 'default';
  return `${safeOwner}:${safeConv}`;
}

function cleanupExpiredConversations() {
  const now = Date.now();
  for (const [key, entry] of conversations.entries()) {
    if (now - entry.updatedAt > CONV_TTL_MS) {
      conversations.delete(key);
    }
  }
}

const cleanupTimer = setInterval(cleanupExpiredConversations, CLEANUP_INTERVAL_MS);
cleanupTimer.unref();

function trimHistory(messages) {
  const recent = messages.slice(-MAX_TURNS_PER_CONVERSATION);
  let totalChars = 0;
  const kept = [];

  // Giữ từ tin nhắn mới nhất trở về trước trong ngưỡng MAX_TOTAL_CONTEXT_CHARS
  for (let i = recent.length - 1; i >= 0; i--) {
    const msg = recent[i];
    const len = msg.content.length;
    if (totalChars + len > MAX_TOTAL_CONTEXT_CHARS && kept.length > 0) {
      break;
    }
    totalChars += len;
    kept.unshift({ role: msg.role, content: msg.content });
  }

  return kept;
}

export function getConversationHistory(ownerId, conversationId) {
  const key = makeKey(ownerId, conversationId);
  const entry = conversations.get(key);
  if (!entry) {
    return [];
  }
  entry.updatedAt = Date.now();
  return trimHistory(entry.messages);
}

export function appendConversationTurn(ownerId, conversationId, userText, assistantText) {
  if (!userText || !assistantText) return;

  const key = makeKey(ownerId, conversationId);

  if (!conversations.has(key) && conversations.size >= MAX_CONVERSATIONS) {
    cleanupExpiredConversations();
    while (conversations.size >= MAX_CONVERSATIONS) {
      const oldestKey = conversations.keys().next().value;
      if (!oldestKey) break;
      conversations.delete(oldestKey);
    }
  }

  const existing = conversations.get(key);
  const nextMessages = existing ? [...existing.messages] : [];
  nextMessages.push({ role: 'user', content: userText });
  nextMessages.push({ role: 'assistant', content: assistantText });

  conversations.set(key, {
    messages: trimHistory(nextMessages),
    updatedAt: Date.now(),
  });
}

export function clearConversation(ownerId, conversationId) {
  const key = makeKey(ownerId, conversationId);
  return conversations.delete(key);
}
