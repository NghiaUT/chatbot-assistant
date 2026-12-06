import React from 'react';
import { AlertCircle, RotateCcw } from 'lucide-react';
import { ReasoningPanel } from './ReasoningPanel';
import { MarkdownRenderer } from './MarkdownRenderer';

function getAssistantMetaText(status, timestamp) {
  if (status === 'thinking') return 'Đang suy nghĩ';
  if (status === 'answering') return 'Đang trả lời';
  if (status === 'error') return 'Không thể phản hồi';
  return timestamp || 'Vừa xong';
}

export function MessageBubble({ message, onRetry }) {
  const isUser = message.role === 'user';
  const isError = message.status === 'error';
  const isPureError = isError && !message.errorMessage;
  const showReasoning =
    !isUser &&
    (message.status === 'thinking' || Boolean(message.thoughtsText));

  return (
    <div className={`message-row ${isUser ? 'user' : 'assistant'}`}>
      {!isUser && (
        <div
          className={`message-gutter ${isError ? 'is-error' : ''}`}
          aria-hidden="true"
        >
          {isError ? (
            <AlertCircle size={16} strokeWidth={1.75} />
          ) : (
            <span className="assistant-monogram">C</span>
          )}
        </div>
      )}

      <div className="message-content-wrapper">
        <div className={`message-bubble ${isError ? 'error-bubble' : ''}`}>
          {isUser ? (
            <div className="user-message-text">{message.content}</div>
          ) : (
            <>
              {showReasoning && (
                <ReasoningPanel
                  thoughtsText={message.thoughtsText}
                  status={message.status}
                  thinkingDurationMs={message.thinkingDurationMs}
                />
              )}

              {!isPureError && message.content && (
                <MarkdownRenderer
                  content={message.content}
                  isStreaming={message.status === 'answering'}
                />
              )}

              {isError && (
                <div className={isPureError ? 'error-message-text' : 'error-inline-notice'}>
                  {message.errorMessage || message.content}
                </div>
              )}
            </>
          )}

          {isError && onRetry && (
            <div className="error-actions">
              <button
                type="button"
                className="retry-btn"
                onClick={() => onRetry(message)}
                aria-label="Thử lại gửi tin nhắn này"
              >
                <RotateCcw size={14} strokeWidth={1.75} />
                <span>Thử lại</span>
              </button>
            </div>
          )}
        </div>

        <div className="message-meta">
          <span>
            {isUser
              ? message.timestamp || 'Vừa xong'
              : getAssistantMetaText(message.status, message.timestamp)}
          </span>
        </div>
      </div>
    </div>
  );
}
