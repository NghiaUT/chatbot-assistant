/**
 * Phân tích chuỗi thought summary thô thành các bước suy luận có cấu trúc
 * @param {string} thoughtText
 * @returns {Array<{ id: string, title: string, body: string }>}
 */
export function parseReasoningSteps(thoughtText) {
  if (!thoughtText || typeof thoughtText !== 'string') {
    return [];
  }

  const normalized = thoughtText.replace(/\r\n/g, '\n').trim();
  if (!normalized) {
    return [];
  }

  // Tách theo đoạn có tiêu đề in đậm ở đầu dòng (**Tiêu đề**) hoặc khoảng trống kép (\n\n)
  const rawBlocks = normalized
    .split(/\n{2,}(?=\*\*)|(?=\n\*\*[^*\n]+\*\*(?:\n|$))|\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  return rawBlocks.map((block, index) => {
    const headingMatch = block.match(/^\*\*([^*\n]+?)\*\*\s*(?:\n+([\s\S]*))?$/);
    if (headingMatch) {
      return {
        id: `step-${index}`,
        title: headingMatch[1].trim(),
        body: (headingMatch[2] || '').trim(),
      };
    }

    return {
      id: `step-${index}`,
      title: `Bước ${index + 1}`,
      body: block,
    };
  });
}
