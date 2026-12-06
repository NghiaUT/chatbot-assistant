/**
 * Ánh xạ lỗi từ Google Gemini API / cấu hình sang HTTP status, mã lỗi và thông báo chuẩn
 */
export function mapGeminiError(err) {
  // 1. Lỗi cấu hình thiếu API Key
  if (err?.code === 'MISSING_API_KEY') {
    return {
      status: 500,
      code: 'MISSING_API_KEY',
      message:
        'Máy chủ chưa được cấu hình biến môi trường GEMINI_API_KEY. Vui lòng lấy API key miễn phí tại https://aistudio.google.com và thêm vào file .env.',
    };
  }

  const errMsg = (err?.message || '').toLowerCase();

  // 2. Lỗi xác thực API Key từ Google Gemini
  if (
    errMsg.includes('api_key_invalid') ||
    errMsg.includes('api key not valid') ||
    errMsg.includes('permission_denied') ||
    err?.status === 401 ||
    err?.status === 403
  ) {
    return {
      status: 401,
      code: 'GEMINI_AUTH_ERROR',
      message:
        'Khóa GEMINI_API_KEY không hợp lệ hoặc chưa được kích hoạt. Vui lòng kiểm tra lại tại Google AI Studio.',
    };
  }

  // 3. Lỗi Quota / Rate limit từ Google Gemini
  if (err?.status === 429 || errMsg.includes('resource_exhausted') || errMsg.includes('quota')) {
    return {
      status: 429,
      code: 'GEMINI_RATE_LIMIT',
      message:
        'Hệ thống Google Gemini đang quá tải hoặc tài khoản đã vượt giới hạn hạn mức (Quota / Rate limit). Vui lòng thử lại sau ít phút.',
    };
  }

  // 4. Lỗi mô hình không tìm thấy
  if (err?.status === 404 || errMsg.includes('not found') || errMsg.includes('model not found')) {
    return {
      status: 404,
      code: 'GEMINI_MODEL_NOT_FOUND',
      message:
        'Mô hình Google Gemini được cấu hình không tồn tại hoặc không hỗ trợ. Vui lòng kiểm tra lại biến GEMINI_MODEL.',
    };
  }

  // 5. Lỗi Timeout / Mạng
  if (err?.code === 'ETIMEDOUT' || err?.name === 'TimeoutError' || errMsg.includes('timeout')) {
    return {
      status: 504,
      code: 'GEMINI_TIMEOUT',
      message:
        'Hết thời gian chờ phản hồi từ Google Gemini API (Gateway Timeout). Vui lòng thử lại.',
    };
  }

  if (
    err?.code === 'ENOTFOUND' ||
    err?.name === 'APIConnectionError' ||
    errMsg.includes('network') ||
    errMsg.includes('fetch failed')
  ) {
    return {
      status: 502,
      code: 'GEMINI_CONNECTION_ERROR',
      message:
        'Không thể kết nối tới máy chủ Google Gemini API. Vui lòng kiểm tra kết nối mạng của server.',
    };
  }

  // 6. Lỗi mặc định nội bộ máy chủ (ẩn stack trace để bảo mật)
  return {
    status: 500,
    code: 'INTERNAL_SERVER_ERROR',
    message: 'Đã xảy ra lỗi trong quá trình xử lý yêu cầu phản hồi từ Google Gemini API.',
  };
}

/**
 * Middleware xử lý lỗi tập trung, đảm bảo bảo mật và tính nhất quán
 */
export function errorHandler(err, req, res, next) {
  // Ghi log lỗi an toàn phía server (chỉ log error name và status, KHÔNG log secret/body)
  console.error(`[Server Error] ${err.name || 'Error'}: ${err.message || 'Unknown error'}`);

  const mapped = mapGeminiError(err);
  return res.status(mapped.status).json({
    error: {
      message: mapped.message,
      code: mapped.code,
    },
  });
}
