import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Bot } from 'lucide-react';
import { MessageBubble } from './MessageBubble';

export function MessageList({ messages, isGenerating, onRetry }) {
  const containerRef = useRef(null);
  const bottomMarkerRef = useRef(null);
  const [shouldAutoScroll, setShouldAutoScroll] = useState(true);

  // Kiểm tra xem người dùng có đang ở gần đáy danh sách không
  const handleScroll = useCallback(() => {
    if (!containerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
    // Nếu khoảng cách đến đáy <= 120px thì coi như đang ở đáy
    const isAtBottom = scrollHeight - scrollTop - clientHeight <= 120;
    setShouldAutoScroll(isAtBottom);
  }, []);

  // Cuộn xuống đáy nếu shouldAutoScroll = true
  useEffect(() => {
    if (shouldAutoScroll && bottomMarkerRef.current) {
      bottomMarkerRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isGenerating, shouldAutoScroll]);

  return (
    <div
      ref={containerRef}
      className="message-list"
      onScroll={handleScroll}
      role="log"
      aria-live="polite"
      aria-label="Lịch sử tin nhắn"
    >
      <div className="messages-inner-container">
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} onRetry={onRetry} />
        ))}

        {isGenerating && (
          <div className="message-row assistant">
            <div className="message-avatar" aria-hidden="true">
              <Bot size={18} />
            </div>
            <div className="message-content-wrapper">
              <div className="message-bubble typing-bubble" aria-label="Đang sinh phản hồi">
                <span className="typing-dot" />
                <span className="typing-dot" />
                <span className="typing-dot" />
              </div>
              <div className="message-meta">
                <span>Chatbox đang phản hồi...</span>
              </div>
            </div>
          </div>
        )}

        <div ref={bottomMarkerRef} style={{ height: 1 }} />
      </div>
    </div>
  );
}
