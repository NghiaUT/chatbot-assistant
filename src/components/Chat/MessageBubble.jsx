import React from 'react';
import { User, Bot, AlertCircle, RotateCcw } from 'lucide-react';

export function MessageBubble({ message, onRetry }) {
  const isUser = message.role === 'user';
  const isError = message.status === 'error';

  return (
    <div className={`message-row ${isUser ? 'user' : 'assistant'}`}>
      <div className="message-avatar" aria-hidden="true">
        {isUser ? (
          <User size={18} />
        ) : isError ? (
          <AlertCircle size={18} style={{ color: 'var(--color-error)' }} />
        ) : (
          <Bot size={18} />
        )}
      </div>

      <div className="message-content-wrapper">
        <div className={`message-bubble ${isError ? 'error-bubble' : ''}`}>
          <div>{message.content}</div>

          {isError && onRetry && (
            <div className="error-actions">
              <button
                type="button"
                className="retry-btn"
                onClick={() => onRetry(message)}
                aria-label="Thử lại gửi tin nhắn này"
              >
                <RotateCcw size={14} />
                <span>Thử lại</span>
              </button>
            </div>
          )}
        </div>

        <div className="message-meta">
          <span>{isUser ? 'Bạn' : isError ? 'Có lỗi xảy ra' : 'Chat'}</span>
          <span>•</span>
          <span>{message.timestamp || 'Vừa xong'}</span>
        </div>
      </div>
    </div>
  );
}
