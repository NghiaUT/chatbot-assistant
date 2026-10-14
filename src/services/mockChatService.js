/**
 * Mock Chat Service for Phase 1
 * Giả lập phản hồi từ AI với độ trễ 600ms - 900ms.
 * Trong Phase 1: KHÔNG gọi API thực tế, KHÔNG cần API key.
 */

export const mockChatService = {
  /**
   * Gửi tin nhắn đến service giả lập
   * @param {string} userText - Nội dung tin nhắn của người dùng
   * @param {object} options - Tùy chọn cấu hình (isRetry, forceError, delay)
   * @returns {Promise<{ content: string, isMock: boolean }>}
   */
  async sendMessage(userText, options = {}) {
    const trimmed = (userText || '').trim();
    const delay = options.delay || Math.floor(Math.random() * 300) + 600; // 600ms - 900ms

    await new Promise((resolve) => setTimeout(resolve, delay));

    // Nếu là thao tác Retry trên tin nhắn lỗi, cho phép thử lại thành công để kiểm thử hoàn tất luồng
    if (options.isRetry) {
      return {
        content: `[Phản hồi thử nghiệm sau khi Retry] Yêu cầu của bạn đã được xử lý lại thành công!\nNội dung gốc: "${trimmed}"\n\n✅ Nút Thử lại (Retry) hoạt động chính xác trên giao diện Phase 1.`,
        isMock: true,
      };
    }

    // Kích hoạt mô phỏng lỗi khi người dùng gửi /error hoặc tùy chọn forceError
    if (trimmed.toLowerCase() === '/error' || options.forceError) {
      const error = new Error(
        'Lỗi mô phỏng [500]: Không thể xử lý yêu cầu phản hồi từ AI. Đây là lỗi giả lập kích hoạt bởi lệnh "/error" để kiểm tra tính năng Retry trên giao diện.'
      );
      error.isMockError = true;
      throw error;
    }

    // Phản hồi mẫu thông thường
    return {
      content: `[Phản hồi thử nghiệm] Tôi đã nhận được tin nhắn của bạn:\n"${trimmed}"\n\n📌 Lưu ý: Ứng dụng hiện đang chạy Mock Service ở Phase 1 để kiểm thử UI và tương tác. Backend và OpenAI API sẽ được tích hợp ở Phase 2.`,
      isMock: true,
    };
  },
};
