import React from 'react';

const STUDY_PROMPTS = [
  {
    subject: 'Kinh tế',
    prompt: 'Giải thích nguyên lý hoạt động của kinh tế thị trường với ví dụ thực tế dễ hiểu.',
  },
  {
    subject: 'Tiểu luận',
    prompt: 'Lập dàn ý chi tiết cho bài tiểu luận về chuyển đổi số và tác động tới giới trẻ.',
  },
  {
    subject: 'Lập trình',
    prompt: 'Giải thích sự khác nhau giữa SQL và NoSQL, khi nào nên dùng loại nào?',
  },
  {
    subject: 'Ngoại ngữ',
    prompt: 'Hãy giúp mình sửa ngữ pháp và trau chuốt lại email xin thực tập bằng tiếng Anh.',
  },
];

export function EmptyState({ onSelectSuggestion }) {
  return (
    <div className="empty-state">
      <div className="empty-state-inner">
        <h2 className="empty-state-title">Hôm nay bạn đang học gì?</h2>
        <p className="empty-state-desc">
          Giải bài tập, ôn khái niệm, sửa mã nguồn hoặc lập dàn ý.
        </p>

        <div className="prompt-list" role="list" aria-label="Gợi ý câu hỏi theo môn học">
          {STUDY_PROMPTS.map((item) => (
            <button
              key={item.subject}
              type="button"
              className="prompt-row"
              role="listitem"
              onClick={() => onSelectSuggestion(item.prompt)}
            >
              <span className="prompt-subject">{item.subject}</span>
              <span className="prompt-text">{item.prompt}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
