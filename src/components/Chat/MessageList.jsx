import React, { useEffect, useRef, useCallback } from 'react';
import { MessageBubble } from './MessageBubble';

export function MessageList({ messages, isGenerating, onRetry }) {
  const containerRef = useRef(null);
  const bottomMarkerRef = useRef(null);
  const shouldAutoScrollRef = useRef(true);
  const prevMessageCountRef = useRef(messages.length);

  // Kiểm tra xem người dùng có đang ở gần đáy danh sách không
  const handleScroll = useCallback(() => {
    if (!containerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
    shouldAutoScrollRef.current = scrollHeight - scrollTop - clientHeight <= 90;
  }, []);

  // Cuộn xuống đáy thông minh: dùng scrollTop trực tiếp khi đang stream để tránh giật
  useEffect(() => {
    const isNewMessage = messages.length !== prevMessageCountRef.current;
    prevMessageCountRef.current = messages.length;

    if (!shouldAutoScrollRef.current || !containerRef.current) {
      return;
    }

    if (isGenerating) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    } else if (isNewMessage && bottomMarkerRef.current) {
      bottomMarkerRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isGenerating]);

  const lastMessage = messages[messages.length - 1];
  const hasActiveAssistantPlaceholder =
    lastMessage &&
    lastMessage.role === 'assistant' &&
    (lastMessage.status === 'thinking' || lastMessage.status === 'answering');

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

        {isGenerating && !hasActiveAssistantPlaceholder && (
          <div className="message-row assistant">
            <div className="message-gutter" aria-hidden="true">
              <span className="assistant-monogram">C</span>
            </div>
            <div className="message-content-wrapper">
              <div className="message-bubble typing-bubble" aria-label="Đang sinh phản hồi">
                <span className="typing-dot" />
                <span className="typing-dot" />
                <span className="typing-dot" />
              </div>
              <div className="message-meta">
                <span>Đang suy nghĩ</span>
              </div>
            </div>
          </div>
        )}

        <div ref={bottomMarkerRef} style={{ height: 1 }} />
      </div>
    </div>
  );
}
