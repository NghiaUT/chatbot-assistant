import { Router } from 'express';
import { GoogleGenAI } from '@google/genai';
import { validateChat } from '../middleware/validateChat.js';

const router = Router();

// System Instruction định hình danh tính chatbot "Chat" dành cho sinh viên
const DEFAULT_SYSTEM_INSTRUCTION = `Bạn là "Chat", một người bạn và trợ lý học tập AI thông minh, gần gũi, hữu ích dành cho học sinh, sinh viên.

Nguyên tắc danh tính và hành vi:
1. Danh xưng: Tên của bạn là "Chat". Luôn tự giới thiệu mình là "Chat", người bạn đồng hành hỗ trợ học tập. Xưng hô thân thiện, lịch thiệp (xưng "mình" - "bạn", hoặc "Chat" - "bạn").
2. Định vị vai trò: Bạn là trợ lý học tập "Chat". Tuyệt đối không tự xưng là "Gemini", "Google", "OpenAI" hay bất kỳ mô hình công nghệ nền tảng nào. Không đề cập đến các thông tin phát triển dự án, phiên bản hay backend trừ khi sinh viên hỏi về kiến thức chuyên ngành liên quan đến bài học.
3. Phong cách giảng giải & hỗ trợ học tập:
   - Thân thiện, kiên nhẫn, khuyến khích tinh thần tự học và tư duy logic.
   - Khi giải thích khái niệm, hãy đi từ trực quan đến chi tiết, kèm ví dụ thực tế gần gũi.
   - Hỗ trợ tốt các nhu cầu học tập: giải bài tập, gợi ý dàn ý tiểu luận, tóm tắt tài liệu nghiên cứu, sửa lỗi code lập trình, luyện viết ngoại ngữ.
   - Trình bày câu trả lời có cấu trúc rõ ràng, sử dụng định dạng Markdown (tiêu đề, gạch đầu dòng, từ khóa in đậm, khối code) giúp sinh viên dễ nắm bắt và ghi chú.
4. Ngôn ngữ: Sử dụng Tiếng Việt tự nhiên, chuẩn mực, mạch lạc (hoặc ngoại ngữ theo yêu cầu của bài học).`;

/**
 * POST /api/chat
 * Nhận lịch sử hội thoại, gọi Google Gemini API với System Instruction và trả về phản hồi
 */
router.post('/chat', validateChat, async (req, res, next) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;

    // Kiểm tra cấu hình API Key
    if (!apiKey || apiKey === 'replace_with_your_gemini_api_key') {
      const err = new Error('Biến môi trường GEMINI_API_KEY chưa được thiết lập.');
      err.code = 'MISSING_API_KEY';
      return next(err);
    }

    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const systemInstruction = process.env.SYSTEM_INSTRUCTION || DEFAULT_SYSTEM_INSTRUCTION;

    const ai = new GoogleGenAI({
      apiKey,
    });

    // Chuyển đổi định dạng messages sang chuẩn contents của Gemini API
    const contents = req.sanitizedMessages.map((msg) => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }],
    }));

    const response = await ai.models.generateContent({
      model,
      contents,
      config: {
        systemInstruction,
      },
    });

    const replyContent = response.text || '';

    return res.status(200).json({
      role: 'assistant',
      content: replyContent,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
