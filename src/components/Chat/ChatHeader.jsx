import React from 'react';
import { Menu, Plus, Sun, Moon } from 'lucide-react';

export function ChatHeader({
  title,
  onToggleSidebar,
  theme,
  onToggleTheme,
  onNewChat,
}) {
  return (
    <header className="chat-header">
      <div className="chat-header-left">
        <button
          type="button"
          className="menu-toggle-btn"
          onClick={onToggleSidebar}
          aria-label="Mở danh sách cuộc trò chuyện"
        >
          <Menu size={20} />
        </button>

        <div className="chat-title-info">
          <h1 className="chat-title">{title || 'Đoạn chat mới'}</h1>
          <div className="chat-subtitle">
            <span className="status-indicator" aria-hidden="true" />
            <span>Trực tuyến • Sẵn sàng hỗ trợ</span>
          </div>
        </div>
      </div>

      <div className="chat-header-actions">
        {onNewChat && (
          <button
            type="button"
            className="header-action-btn"
            onClick={onNewChat}
            aria-label="Tạo đoạn chat mới"
            title="Đoạn chat mới"
          >
            <Plus size={19} />
          </button>
        )}

        <button
          type="button"
          className="header-action-btn theme-toggle-btn"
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
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>
    </header>
  );
}
