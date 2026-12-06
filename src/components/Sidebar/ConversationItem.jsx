import React from 'react';

export function ConversationItem({ conversation, isActive, onSelect }) {
  return (
    <button
      type="button"
      className={`conversation-item ${isActive ? 'active' : ''}`}
      onClick={() => onSelect(conversation.id)}
      aria-label={`Cuộc hội thoại: ${conversation.title}`}
      aria-current={isActive ? 'true' : 'false'}
    >
      <span className="conversation-title">
        {conversation.title || 'Đoạn chat mới'}
      </span>
    </button>
  );
}
