/**
 * Chat Service - Gọi API Backend Express POST /api/chat
 */
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

export const chatService = {
  /**
   * Gửi ngữ cảnh hội thoại lên backend và nhận câu trả lời từ AI
   * @param {Array<{ role: string, content: string, status?: string }>} conversationMessages
   * @returns {Promise<{ role: string, content: string }>}
   */
  async sendMessage(conversationMessages) {
    // Lọc và chỉ gửi các message hợp lệ (user/assistant) không bị lỗi
    const sanitizedContext = (conversationMessages || [])
      .filter(
        (m) =>
          (m.role === 'user' || m.role === 'assistant') &&
          m.status !== 'error' &&
          m.content &&
          m.content.trim().length > 0
      )
      .slice(-20) // Chỉ gửi tối đa 20 tin nhắn gần nhất
      .map((m) => ({
        role: m.role,
        content: m.content.trim(),
      }));

    if (sanitizedContext.length === 0) {
      throw new Error('Không có tin nhắn hợp lệ để gửi đi.');
    }

    const endpoint = `${API_BASE_URL}/api/chat`;

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ messages: sanitizedContext }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        const errorMsg =
          data?.error?.message ||
          `Máy chủ phản hồi với mã lỗi [${response.status}]. Vui lòng thử lại.`;
        const err = new Error(errorMsg);
        err.status = response.status;
        err.code = data?.error?.code;
        throw err;
      }

      return {
        role: 'assistant',
        content: data.content || '',
      };
    } catch (err) {
      // Nếu là lỗi fetch mạng
      if (err.name === 'TypeError' && err.message.includes('fetch')) {
        throw new Error(
          'Không thể kết nối đến máy chủ backend (http://localhost:3001). Vui lòng đảm bảo backend đang chạy.'
        );
      }
      throw err;
    }
  },
};
