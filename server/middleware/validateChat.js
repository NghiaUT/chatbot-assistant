/**
 * Middleware kiểm tra dữ liệu đầu vào cho POST /api/chat
 * Hỗ trợ cả payload mới { conversationId, message } (chỉ gửi tin nhắn mới)
 * lẫn payload tương thích ngược { conversationId?, messages } kèm giới hạn tổng dung lượng.
 */
const MAX_MESSAGES = 20;
const MAX_CONTENT_LENGTH = 4000;
const MAX_USER_MESSAGE_LENGTH = 2000;
const MAX_TOTAL_CONTEXT_CHARS = 12000;
const ALLOWED_ROLES = ["user", "assistant"];
const CONV_ID_REGEX = /^[a-zA-Z0-9_-]{1,80}$/;

function resolveConversationId(rawId) {
  if (typeof rawId === "string" && CONV_ID_REGEX.test(rawId.trim())) {
    return rawId.trim();
  }
  return "default";
}

export function validateChat(req, res, next) {
  const body = req.body || {};
  const conversationId = resolveConversationId(body.conversationId);

  // Nhánh 1 (Khuyến nghị bảo mật): client chỉ gửi { conversationId, message }
  if (body.messages === undefined && body.message !== undefined) {
    if (typeof body.message !== "string") {
      return res.status(400).json({
        error: {
          message: "Nội dung tin nhắn phải là một chuỗi văn bản.",
          code: "INVALID_CONTENT_TYPE",
        },
      });
    }

    const trimmed = body.message.trim();
    if (!trimmed) {
      return res.status(400).json({
        error: {
          message:
            "Nội dung tin nhắn không được để trống hoặc chỉ chứa khoảng trắng.",
          code: "EMPTY_CONTENT",
        },
      });
    }

    if (trimmed.length > MAX_USER_MESSAGE_LENGTH) {
      return res.status(400).json({
        error: {
          message: `Độ dài tin nhắn (${trimmed.length} ký tự) vượt quá giới hạn tối đa ${MAX_USER_MESSAGE_LENGTH} ký tự.`,
          code: "CONTENT_TOO_LONG",
        },
      });
    }

    req.chatInput = {
      conversationId,
      userMessage: trimmed,
    };
    req.sanitizedMessages = [{ role: "user", content: trimmed }];
    return next();
  }

  // Nhánh 2 (Tương thích ngược): payload chứa mảng messages
  const { messages } = body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({
      error: {
        message:
          'Dữ liệu không hợp lệ: "messages" phải là một mảng danh sách tin nhắn.',
        code: "INVALID_MESSAGES_FORMAT",
      },
    });
  }

  if (messages.length === 0) {
    return res.status(400).json({
      error: {
        message: 'Danh sách "messages" không được để trống.',
        code: "EMPTY_MESSAGES",
      },
    });
  }

  if (messages.length > MAX_MESSAGES) {
    return res.status(400).json({
      error: {
        message: `Vượt quá số lượng tin nhắn cho phép: tối đa ${MAX_MESSAGES} tin nhắn gần nhất trong một yêu cầu.`,
        code: "MESSAGE_LIMIT_EXCEEDED",
      },
    });
  }

  const sanitizedMessages = [];
  let totalChars = 0;

  for (let i = 0; i < messages.length; i++) {
    const msg = messages[i];

    if (!msg || typeof msg !== "object") {
      return res.status(400).json({
        error: {
          message: `Tin nhắn tại vị trí #${i + 1} phải là một đối tượng.`,
          code: "INVALID_MESSAGE_OBJECT",
        },
      });
    }

    const { role, content } = msg;

    if (!ALLOWED_ROLES.includes(role)) {
      return res.status(400).json({
        error: {
          message: `Vai trò "${role}" tại tin nhắn #${i + 1} không hợp lệ. Chỉ chấp nhận "user" hoặc "assistant".`,
          code: "INVALID_ROLE",
        },
      });
    }

    if (typeof content !== "string") {
      return res.status(400).json({
        error: {
          message: `Nội dung tin nhắn #${i + 1} phải là một chuỗi văn bản.`,
          code: "INVALID_CONTENT_TYPE",
        },
      });
    }

    const trimmedContent = content.trim();

    if (!trimmedContent) {
      return res.status(400).json({
        error: {
          message: `Nội dung tin nhắn #${i + 1} không được để trống hoặc chỉ chứa khoảng trắng.`,
          code: "EMPTY_CONTENT",
        },
      });
    }

    if (trimmedContent.length > MAX_CONTENT_LENGTH) {
      return res.status(400).json({
        error: {
          message: `Độ dài tin nhắn #${i + 1} (${trimmedContent.length} ký tự) vượt quá giới hạn tối đa ${MAX_CONTENT_LENGTH} ký tự.`,
          code: "CONTENT_TOO_LONG",
        },
      });
    }

    totalChars += trimmedContent.length;
    if (totalChars > MAX_TOTAL_CONTEXT_CHARS) {
      return res.status(400).json({
        error: {
          message: `Tổng độ dài ngữ cảnh vượt quá giới hạn tối đa ${MAX_TOTAL_CONTEXT_CHARS} ký tự.`,
          code: "TOTAL_CONTEXT_TOO_LONG",
        },
      });
    }

    sanitizedMessages.push({
      role,
      content: trimmedContent,
    });
  }

  const lastMessage = sanitizedMessages[sanitizedMessages.length - 1];
  if (lastMessage.role !== "user") {
    return res.status(400).json({
      error: {
        message: 'Tin nhắn cuối cùng phải có vai trò là "user".',
        code: "LAST_MESSAGE_MUST_BE_USER",
      },
    });
  }

  // Gắn mảng tin nhắn đã qua làm sạch vào request (không tin cậy lịch sử assistant từ client)
  req.sanitizedMessages = sanitizedMessages;
  req.chatInput = {
    conversationId,
    userMessage: lastMessage.content,
  };
  return next();
}
