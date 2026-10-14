import React from 'react';
import { MessageSquare } from 'lucide-react';

export function ConversationItem({ conversation, isActive, onSelect }) {
  return (
    <button
      type="button"
      className={`conversation-item ${isActive ? 'active' : ''}`}
      onClick={() => onSelect(conversation.id)}
      aria-label={`Cuộc hội thoại: ${conversation.title}`}
      aria-current={isActive ? 'true' : 'false'}
    >
      <MessageSquare className="conversation-icon" size={16} aria-hidden="true" />
      <span className="conversation-title">{conversation.title || 'Hội thoại không tên'}</span>
    </button>
  );
}
