/**
 * Middleware kiểm tra dữ liệu đầu vào cho POST /api/chat
 */
const MAX_MESSAGES = 20;
const MAX_CONTENT_LENGTH = 4000;
const ALLOWED_ROLES = ['user', 'assistant'];

export function validateChat(req, res, next) {
  const { messages } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({
      error: {
        message: 'Dữ liệu không hợp lệ: "messages" phải là một mảng danh sách tin nhắn.',
        code: 'INVALID_MESSAGES_FORMAT',
      },
    });
  }

  if (messages.length === 0) {
    return res.status(400).json({
      error: {
        message: 'Danh sách "messages" không được để trống.',
        code: 'EMPTY_MESSAGES',
      },
    });
  }

  if (messages.length > MAX_MESSAGES) {
    return res.status(400).json({
      error: {
        message: `Vượt quá số lượng tin nhắn cho phép: tối đa ${MAX_MESSAGES} tin nhắn gần nhất trong một yêu cầu.`,
        code: 'MESSAGE_LIMIT_EXCEEDED',
      },
    });
  }

  const sanitizedMessages = [];

  for (let i = 0; i < messages.length; i++) {
    const msg = messages[i];

    if (!msg || typeof msg !== 'object') {
      return res.status(400).json({
        error: {
          message: `Tin nhắn tại vị trí #${i + 1} phải là một đối tượng.`,
          code: 'INVALID_MESSAGE_OBJECT',
        },
      });
    }

    const { role, content } = msg;

    if (!ALLOWED_ROLES.includes(role)) {
      return res.status(400).json({
        error: {
          message: `Vai trò "${role}" tại tin nhắn #${i + 1} không hợp lệ. Chỉ chấp nhận "user" hoặc "assistant".`,
          code: 'INVALID_ROLE',
        },
      });
    }

    if (typeof content !== 'string') {
      return res.status(400).json({
        error: {
          message: `Nội dung tin nhắn #${i + 1} phải là một chuỗi văn bản.`,
          code: 'INVALID_CONTENT_TYPE',
        },
      });
    }

    const trimmedContent = content.trim();

    if (!trimmedContent) {
      return res.status(400).json({
        error: {
          message: `Nội dung tin nhắn #${i + 1} không được để trống hoặc chỉ chứa khoảng trắng.`,
          code: 'EMPTY_CONTENT',
        },
      });
    }

    if (trimmedContent.length > MAX_CONTENT_LENGTH) {
      return res.status(400).json({
        error: {
          message: `Độ dài tin nhắn #${i + 1} (${trimmedContent.length} ký tự) vượt quá giới hạn tối đa ${MAX_CONTENT_LENGTH} ký tự.`,
          code: 'CONTENT_TOO_LONG',
        },
      });
    }

    sanitizedMessages.push({
      role,
      content: trimmedContent,
    });
  }

  // Gắn mảng tin nhắn đã qua làm sạch vào request
  req.sanitizedMessages = sanitizedMessages;
  next();
}
