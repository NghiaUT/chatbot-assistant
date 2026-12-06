import React, { useRef, useEffect } from 'react';
import { ArrowUp, Square } from 'lucide-react';

export function ChatInput({
  input,
  setInput,
  onSend,
  isGenerating,
  onStopGenerating,
}) {
  const textareaRef = useRef(null);

  // Tự động căn chỉnh chiều cao textarea theo nội dung, ẩn thanh cuộn khi chưa vượt trần
  useEffect(() => {
    const el = textareaRef.current;
    if (el) {
      el.style.height = 'auto';
      const scrollHeight = el.scrollHeight;
      el.style.height = `${Math.min(scrollHeight, 160)}px`;
      el.style.overflowY = scrollHeight > 160 ? 'auto' : 'hidden';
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
                ? 'Chat đang trả lời...'
                : 'Đặt câu hỏi về bài học...'
            }
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isGenerating}
            rows={1}
            aria-label="Nội dung tin nhắn"
          />

          {isGenerating ? (
            <button
              type="button"
              className="send-button stop-button"
              onClick={onStopGenerating}
              aria-label="Dừng phản hồi"
              title="Dừng phản hồi"
            >
              <Square size={13} fill="currentColor" />
            </button>
          ) : (
            <button
              type="button"
              className="send-button"
              onClick={handleSend}
              disabled={!input.trim()}
              aria-label="Gửi tin nhắn"
              title="Gửi tin nhắn (Enter)"
            >
              <ArrowUp size={16} strokeWidth={2} />
            </button>
          )}
        </div>

        <div className="input-footer">
          <div className="keyboard-hints">
            <span className="keyboard-hint">
              <kbd>Enter</kbd> gửi
            </span>
            <span className="keyboard-hint">
              <kbd>Shift</kbd> + <kbd>Enter</kbd> xuống dòng
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
