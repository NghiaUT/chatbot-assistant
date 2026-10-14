import React from 'react';
import { Bot, BookOpen, FileText, Code2, Languages } from 'lucide-react';

export function EmptyState({ onSelectSuggestion }) {
  const suggestions = [
    {
      icon: <BookOpen size={16} />,
      title: 'Giải thích bài học',
      prompt: 'Giải thích nguyên lý hoạt động của kinh tế thị trường với ví dụ thực tế dễ hiểu.',
    },
    {
      icon: <FileText size={16} />,
      title: 'Dàn ý tiểu luận',
      prompt: 'Lập dàn ý chi tiết cho bài tiểu luận về chuyển đổi số và tác động tới giới trẻ.',
    },
    {
      icon: <Code2 size={16} />,
      title: 'Học lập trình',
      prompt: 'Giải thích sự khác nhau giữa SQL và NoSQL, khi nào nên dùng loại nào?',
    },
    {
      icon: <Languages size={16} />,
      title: 'Hỗ trợ viết & dịch',
      prompt: 'Hãy giúp mình sửa ngữ pháp và trau chuốt lại email xin thực tập bằng tiếng Anh.',
    },
  ];

  return (
    <div className="empty-state">
      <div className="empty-state-icon" aria-hidden="true">
        <Bot size={28} />
      </div>

      <h2 className="empty-state-title">Tôi là Chat, bạn cần hỗ trợ gì hôm nay?</h2>
      <p className="empty-state-desc">
        Người bạn đồng hành hỗ trợ bạn học tập, ôn thi, giải thích khái niệm, lập trình và tra cứu thông tin. Hãy nhập câu hỏi hoặc chọn một gợi ý bên dưới:
      </p>

      <div className="suggestion-grid">
        {suggestions.map((item, idx) => (
          <button
            key={idx}
            type="button"
            className="suggestion-card"
            onClick={() => onSelectSuggestion(item.prompt)}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ color: 'var(--color-primary)' }}>{item.icon}</span>
              <span className="suggestion-title">{item.title}</span>
            </div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              "{item.prompt}"
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
