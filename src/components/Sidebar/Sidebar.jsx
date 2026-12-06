import React from 'react';
import { Plus, X, Sun, Moon } from 'lucide-react';
import { ConversationItem } from './ConversationItem';

export function Sidebar({
  conversations,
  activeId,
  onSelectConversation,
  onNewChat,
  isOpen,
  onClose,
  theme,
  onToggleTheme,
}) {
  return (
    <>
      <div
        className={`sidebar-overlay ${isOpen ? 'active' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={`sidebar ${isOpen ? 'open' : ''}`}
        aria-label="Danh sách cuộc trò chuyện"
      >
        <div className="sidebar-header">
          <div className="app-brand">
            <span className="brand-mark" aria-hidden="true">
              C
            </span>
            <span className="brand-name">Chat</span>
          </div>

          <button
            type="button"
            className="close-sidebar-btn"
            onClick={onClose}
            aria-label="Đóng thanh điều hướng"
          >
            <X size={18} strokeWidth={1.75} />
          </button>
        </div>

        <div className="sidebar-actions">
          <button
            type="button"
            className="new-chat-btn"
            onClick={onNewChat}
            aria-label="Tạo cuộc hội thoại mới"
          >
            <Plus size={16} strokeWidth={1.75} />
            <span>Đoạn chat mới</span>
          </button>
        </div>

        <div className="sidebar-conversations">
          <div className="conversation-section-title">Gần đây</div>
          {conversations.map((conv) => (
            <ConversationItem
              key={conv.id}
              conversation={conv}
              isActive={conv.id === activeId}
              onSelect={onSelectConversation}
            />
          ))}
        </div>

        <div className="sidebar-footer">
          <span className="sidebar-role-label">Trợ lý học tập</span>

          <button
            type="button"
            className="sidebar-theme-btn"
            onClick={onToggleTheme}
            aria-label={
              theme === 'dark'
                ? 'Chuyển sang giao diện sáng'
                : 'Chuyển sang giao diện tối'
            }
            title={
              theme === 'dark'
                ? 'Chuyển sang giao diện sáng'
                : 'Chuyển sang giao diện tối'
            }
          >
            {theme === 'dark' ? (
              <Sun size={15} strokeWidth={1.6} />
            ) : (
              <Moon size={15} strokeWidth={1.6} />
            )}
            <span>{theme === 'dark' ? 'Sáng' : 'Tối'}</span>
          </button>
        </div>
      </aside>
    </>
  );
}
