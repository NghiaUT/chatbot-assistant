import React from "react";
import { Plus, MessageSquareCode, X, Sparkles, Sun, Moon } from "lucide-react";
import { ConversationItem } from "./ConversationItem";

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
      {/* Mobile Backdrop Overlay */}
      <div
        className={`sidebar-overlay ${isOpen ? "active" : ""}`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Sidebar Panel */}
      <aside
        className={`sidebar ${isOpen ? "open" : ""}`}
        aria-label="Danh sách cuộc trò chuyện"
      >
        <div className="sidebar-header">
          <div className="app-brand">
            <div className="brand-icon" aria-hidden="true">
              <MessageSquareCode size={20} />
            </div>
            <span>Chatbox</span>
          </div>

          <button
            type="button"
            className="close-sidebar-btn"
            onClick={onClose}
            aria-label="Đóng thanh điều hướng"
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-actions">
          <button
            type="button"
            className="new-chat-btn"
            onClick={onNewChat}
            aria-label="Tạo cuộc hội thoại mới"
          >
            <Plus size={18} />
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
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <Sparkles size={14} style={{ color: "var(--color-primary)" }} />
            <span>Trợ lý học tập</span>
          </div>

          <button
            type="button"
            className="sidebar-theme-btn"
            onClick={onToggleTheme}
            aria-label={
              theme === "dark"
                ? "Chuyển sang giao diện sáng"
                : "Chuyển sang giao diện tối"
            }
            title={
              theme === "dark"
                ? "Chuyển sang giao diện sáng"
                : "Chuyển sang giao diện tối"
            }
          >
            {theme === "dark" ? <Sun size={14} /> : <Moon size={14} />}
            <span>{theme === "dark" ? "Sáng" : "Tối"}</span>
          </button>
        </div>
      </aside>
    </>
  );
}
