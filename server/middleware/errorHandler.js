/**
 * Middleware xử lý lỗi tập trung, đảm bảo bảo mật và tính nhất quán
 */
export function errorHandler(err, req, res, next) {
  // Ghi log lỗi an toàn phía server (chỉ log error name và status, KHÔNG log secret/body)
  console.error(`[Server Error] ${err.name || 'Error'}: ${err.message || 'Unknown error'}`);

  // 1. Lỗi cấu hình thiếu API Key
  if (err.code === 'MISSING_API_KEY') {
    return res.status(500).json({
      error: {
        message: 'Máy chủ chưa được cấu hình biến môi trường GEMINI_API_KEY. Vui lòng lấy API key miễn phí tại https://aistudio.google.com và thêm vào file .env.',
        code: 'MISSING_API_KEY',
      },
    });
  }

  const errMsg = (err.message || '').toLowerCase();

  // 2. Lỗi xác thực API Key từ Google Gemini
  if (
    errMsg.includes('api_key_invalid') ||
    errMsg.includes('api key not valid') ||
    errMsg.includes('permission_denied') ||
    err.status === 401 ||
    err.status === 403
  ) {
    return res.status(401).json({
      error: {
        message: 'Khóa GEMINI_API_KEY không hợp lệ hoặc chưa được kích hoạt. Vui lòng kiểm tra lại tại Google AI Studio.',
        code: 'GEMINI_AUTH_ERROR',
      },
    });
  }

  // 3. Lỗi Quota / Rate limit từ Google Gemini
  if (err.status === 429 || errMsg.includes('resource_exhausted') || errMsg.includes('quota')) {
    return res.status(429).json({
      error: {
        message: 'Hệ thống Google Gemini đang quá tải hoặc tài khoản đã vượt giới hạn hạn mức (Quota / Rate limit). Vui lòng thử lại sau ít phút.',
        code: 'GEMINI_RATE_LIMIT',
      },
    });
  }

  // 4. Lỗi mô hình không tìm thấy
  if (err.status === 404 || errMsg.includes('not found') || errMsg.includes('model not found')) {
    return res.status(404).json({
      error: {
        message: 'Mô hình Google Gemini được cấu hình không tồn tại hoặc không hỗ trợ. Vui lòng kiểm tra lại biến GEMINI_MODEL.',
        code: 'GEMINI_MODEL_NOT_FOUND',
      },
    });
  }

  // 5. Lỗi Timeout / Mạng
  if (err.code === 'ETIMEDOUT' || err.name === 'TimeoutError' || errMsg.includes('timeout')) {
    return res.status(504).json({
      error: {
        message: 'Hết thời gian chờ phản hồi từ Google Gemini API (Gateway Timeout). Vui lòng thử lại.',
        code: 'GEMINI_TIMEOUT',
      },
    });
  }

  if (err.code === 'ENOTFOUND' || err.name === 'APIConnectionError' || errMsg.includes('network') || errMsg.includes('fetch failed')) {
    return res.status(502).json({
      error: {
        message: 'Không thể kết nối tới máy chủ Google Gemini API. Vui lòng kiểm tra kết nối mạng của server.',
        code: 'GEMINI_CONNECTION_ERROR',
      },
    });
  }

  // 6. Lỗi mặc định nội bộ máy chủ (ẩn stack trace để bảo mật)
  return res.status(500).json({
    error: {
      message: 'Đã xảy ra lỗi trong quá trình xử lý yêu cầu phản hồi từ Google Gemini API.',
      code: 'INTERNAL_SERVER_ERROR',
    },
  });
}
