import React, { useState, useEffect } from 'react';
import { initialConversations } from './data/initialConversations';
import { chatService } from './services/chatService';
import { Sidebar } from './components/Sidebar/Sidebar';
import { ChatWindow } from './components/Chat/ChatWindow';

function formatCurrentTime() {
  const now = new Date();
  return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function App() {
  const [conversations, setConversations] = useState(initialConversations);
  const [activeId, setActiveId] = useState(initialConversations[0]?.id || 'default');
  const [isGenerating, setIsGenerating] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('chatbox_theme') || 'dark';
  });

  // Đồng bộ theme với thẻ html và lưu trữ local
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('chatbox_theme', theme);
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const activeConversation =
    conversations.find((c) => c.id === activeId) || conversations[0];

  // Xử lý tạo cuộc hội thoại mới
  const handleNewChat = () => {
    // Nếu hội thoại hiện tại chưa có tin nhắn nào, không cần tạo mới mà giữ nguyên
    if (activeConversation && activeConversation.messages.length === 0) {
      setSidebarOpen(false);
      return;
    }

    const newId = `conv-${Date.now()}`;
    const newConv = {
      id: newId,
      title: 'Đoạn chat mới',
      createdAt: new Date().toISOString(),
      messages: [],
    };

    setConversations((prev) => [newConv, ...prev]);
    setActiveId(newId);
    setSidebarOpen(false);
  };

  // Chọn cuộc hội thoại
  const handleSelectConversation = (id) => {
    setActiveId(id);
    setSidebarOpen(false);
  };

  // Gửi tin nhắn mới
  const handleSendMessage = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || isGenerating) return;

    const userMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: formatCurrentTime(),
    };

    const currentConv = conversations.find((c) => c.id === activeId);
    const existingMessages = currentConv ? currentConv.messages : [];
    const contextToSend = [...existingMessages, userMessage];

    // Cập nhật tin nhắn người dùng vào danh sách hội thoại
    setConversations((prev) =>
      prev.map((conv) => {
        if (conv.id !== activeId) return conv;

        const isFirstMessage = conv.messages.length === 0;
        const newTitle =
          isFirstMessage || conv.title === 'Đoạn chat mới'
            ? trimmed.length > 28
              ? `${trimmed.substring(0, 28)}...`
              : trimmed
            : conv.title;

        return {
          ...conv,
          title: newTitle,
          messages: [...conv.messages, userMessage],
        };
      })
    );

    setIsGenerating(true);

    try {
      const response = await chatService.sendMessage(contextToSend);

      const aiMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: response.content,
        timestamp: formatCurrentTime(),
      };

      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === activeId
            ? { ...conv, messages: [...conv.messages, aiMessage] }
            : conv
        )
      );
    } catch (err) {
      const errorMessage = {
        id: `err-${Date.now()}`,
        role: 'assistant',
        status: 'error',
        content:
          err.message ||
          'Đã xảy ra lỗi trong quá trình xử lý yêu cầu phản hồi từ AI.',
        timestamp: formatCurrentTime(),
        retryPayload: trimmed,
      };

      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === activeId
            ? { ...conv, messages: [...conv.messages, errorMessage] }
            : conv
        )
      );
    } finally {
      setIsGenerating(false);
    }
  };

  // Thử lại tin nhắn bị lỗi
  const handleRetryMessage = async (failedMessage) => {
    if (isGenerating) return;

    const currentConv = conversations.find((c) => c.id === activeId);
    if (!currentConv) return;

    // Lấy context không chứa tin nhắn lỗi
    const contextWithoutError = currentConv.messages.filter(
      (m) => m.id !== failedMessage.id
    );

    // Xóa bong bóng lỗi cũ khỏi danh sách tin nhắn
    setConversations((prev) =>
      prev.map((conv) =>
        conv.id === activeId
          ? {
              ...conv,
              messages: contextWithoutError,
            }
          : conv
      )
    );

    setIsGenerating(true);

    try {
      const response = await chatService.sendMessage(contextWithoutError);

      const aiMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: response.content,
        timestamp: formatCurrentTime(),
      };

      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === activeId
            ? { ...conv, messages: [...conv.messages, aiMessage] }
            : conv
        )
      );
    } catch (err) {
      const errorMessage = {
        id: `err-${Date.now()}`,
        role: 'assistant',
        status: 'error',
        content:
          err.message || 'Thao tác thử lại thất bại. Vui lòng thử lại sau.',
        timestamp: formatCurrentTime(),
        retryPayload: failedMessage.retryPayload,
      };

      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === activeId
            ? { ...conv, messages: [...conv.messages, errorMessage] }
            : conv
        )
      );
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="app-container">
      <Sidebar
        conversations={conversations}
        activeId={activeId}
        onSelectConversation={handleSelectConversation}
        onNewChat={handleNewChat}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      <ChatWindow
        conversation={activeConversation}
        isGenerating={isGenerating}
        onSendMessage={handleSendMessage}
        onRetryMessage={handleRetryMessage}
        onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onNewChat={handleNewChat}
      />
    </div>
  );
}
