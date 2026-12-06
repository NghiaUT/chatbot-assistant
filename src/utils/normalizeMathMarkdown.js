/**
 * Chuẩn hóa cú pháp LaTeX trong Markdown từ \(...\) và \[...\] sang $...$ và $$...$$
 * để remark-math + rehype-katex render ổn định mà không làm hỏng nội dung trong code block.
 * @param {string} text
 * @returns {string}
 */
export function normalizeMathMarkdown(text) {
  if (!text || typeof text !== 'string') {
    return '';
  }

  // Tách riêng fenced code blocks (``` / ~~~) và inline code (`...`) để không biến đổi code mẫu
  const segments = text.split(/(```[\s\S]*?```|~~~[\s\S]*?~~~|`[^`\n]+`)/g);

  return segments
    .map((segment, index) => {
      // Các phần tử ở chỉ số lẻ là code block / inline code -> giữ nguyên
      if (index % 2 === 1) {
        return segment;
      }

      // Chuyển \[ ... \] -> $$ ... $$ (dùng callback để tránh lỗi ký tự $ đặc biệt)
      let out = segment.replace(/\\\[([\s\S]*?)\\\]/g, (_, inner) => {
        const trimmed = inner.trim();
        return trimmed ? `\n$$\n${trimmed}\n$$\n` : '';
      });

      // Chuyển \( ... \) -> $...$ (trim khoảng trắng hai đầu để remark-math luôn nhận diện)
      out = out.replace(/\\\(([\s\S]*?)\\\)/g, (_, inner) => {
        const trimmed = inner.trim();
        return trimmed ? `$${trimmed}$` : '';
      });

      return out;
    })
    .join('');
}
