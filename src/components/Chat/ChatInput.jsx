import React, { useRef, useEffect } from 'react';
import { Send } from 'lucide-react';

export function ChatInput({
  input,
  setInput,
  onSend,
  isGenerating,
}) {
  const textareaRef = useRef(null);

  // Tự động căn chỉnh chiều cao textarea theo nội dung
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = `${Math.min(scrollHeight, 160)}px`;
    }
  }, [input]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSend = () => {
    if (!input.trim() || isGenerating) return;
    onSend(input);
  };

  return (
    <div className="chat-input-area">
      <div className="input-container">
        <div className="input-box-wrapper">
          <textarea
            ref={textareaRef}
            className="chat-textarea"
            placeholder={
              isGenerating
                ? 'Chat đang suy nghĩ câu trả lời...'
                : 'Hỏi Chat bất cứ điều gì về bài học, ý tưởng, thắc mắc... (Enter gửi, Shift + Enter xuống dòng)'
            }
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isGenerating}
            rows={1}
            aria-label="Nội dung tin nhắn"
          />

          <button
            type="button"
            className="send-button"
            onClick={handleSend}
            disabled={!input.trim() || isGenerating}
            aria-label="Gửi tin nhắn"
            title="Gửi tin nhắn (Enter)"
          >
            <Send size={16} />
          </button>
        </div>

        <div className="input-footer">
          <div className="keyboard-hints">
            <span className="keyboard-hint">
              <kbd>Enter</kbd> gửi tin
            </span>
            <span className="keyboard-hint">
              <kbd>Shift</kbd> + <kbd>Enter</kbd> xuống dòng
            </span>
          </div>

          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
            Chat • Trợ lý học tập thông minh
          </div>
        </div>
      </div>
    </div>
  );
}
