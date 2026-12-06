import React, { useState, useEffect, useRef, useCallback } from 'react';
import { initialConversations } from './data/initialConversations';
import { chatService } from './services/chatService';
import { Sidebar } from './components/Sidebar/Sidebar';
import { ChatWindow } from './components/Chat/ChatWindow';

function formatCurrentTime() {
  const now = new Date();
  return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

/**
 * Cắt N ký tự đầu mà không làm đứt cặp surrogate (emoji / ký tự đặc biệt)
 */
function takeSafeSlice(text, count) {
  if (!text || count <= 0) return { head: '', rest: text || '' };
  if (count >= text.length) return { head: text, rest: '' };
  let end = count;
  const lastCode = text.charCodeAt(end - 1);
  if (lastCode >= 0xd800 && lastCode <= 0xdbff && end < text.length) {
    end += 1;
  }
  return {
    head: text.slice(0, end),
    rest: text.slice(end),
  };
}

export default function App() {
  const [conversations, setConversations] = useState(initialConversations);
  const [activeId, setActiveId] = useState(initialConversations[0]?.id || 'default');
  const [isGenerating, setIsGenerating] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('chatbox_theme') || 'dark';
  });

  const abortControllerRef = useRef(null);
  const pendingContentRef = useRef('');
  const revealTimerRef = useRef(null);
  const streamDoneRef = useRef(false);
  const activeMetaRef = useRef(null);

  const clearRevealTimer = useCallback(() => {
    if (revealTimerRef.current) {
      clearInterval(revealTimerRef.current);
      revealTimerRef.current = null;
    }
  }, []);

  const updateAssistantMessage = useCallback((convId, msgId, updater) => {
    setConversations((prev) =>
      prev.map((conv) => {
        if (conv.id !== convId) return conv;
        return {
          ...conv,
          messages: conv.messages.map((msg) =>
            msg.id === msgId ? updater(msg) : msg
          ),
        };
      })
    );
  }, []);

  // Dọn dẹp polling & timer khi unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      clearRevealTimer();
    };
  }, [clearRevealTimer]);

  // Đồng bộ theme với thẻ html, meta theme-color và lưu trữ local
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('chatbox_theme', theme);
    const meta = document.getElementById('theme-color-meta');
    if (meta) {
      meta.setAttribute('content', theme === 'dark' ? '#161618' : '#fafafb');
    }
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

  // Dừng quá trình polling & hiển thị phản hồi hiện tại
  const handleStopGenerating = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    clearRevealTimer();

    const meta = activeMetaRef.current;
    const remaining = pendingContentRef.current;
    pendingContentRef.current = '';
    streamDoneRef.current = true;

    if (meta) {
      const durationMs = !meta.thinkingEnded
        ? Date.now() - meta.thinkingStartMs
        : undefined;
      updateAssistantMessage(meta.convId, meta.msgId, (msg) => ({
        ...msg,
        content: remaining ? msg.content + remaining : msg.content,
        status: 'done',
        stopped: true,
        thinkingDurationMs:
          msg.thinkingDurationMs != null ? msg.thinkingDurationMs : durationMs ?? null,
      }));
      activeMetaRef.current = null;
    }

    setIsGenerating(false);
  }, [clearRevealTimer, updateAssistantMessage]);

  // Hàm dùng chung để khởi tạo placeholder assistant message và polling từng phần
  const startAssistantResponse = useCallback(
    async (targetConvId, userPromptText) => {
      const assistantMsgId = `ai-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const thinkingStartMs = Date.now();

      const placeholderMessage = {
        id: assistantMsgId,
        role: 'assistant',
        status: 'thinking',
        thoughtsText: '',
        content: '',
        thinkingDurationMs: null,
        timestamp: formatCurrentTime(),
        retryPayload: userPromptText,
      };

      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === targetConvId
            ? { ...conv, messages: [...conv.messages, placeholderMessage] }
            : conv
        )
      );

      clearRevealTimer();
      pendingContentRef.current = '';
      streamDoneRef.current = false;

      const controller = new AbortController();
      abortControllerRef.current = controller;
      activeMetaRef.current = {
        convId: targetConvId,
        msgId: assistantMsgId,
        thinkingStartMs,
        thinkingEnded: false,
      };

      setIsGenerating(true);

      const finishIfReady = () => {
        if (streamDoneRef.current && pendingContentRef.current.length === 0) {
          clearRevealTimer();
          if (activeMetaRef.current?.msgId === assistantMsgId) {
            const meta = activeMetaRef.current;
            const durationMs = !meta.thinkingEnded
              ? Date.now() - meta.thinkingStartMs
              : undefined;
            activeMetaRef.current = null;
            updateAssistantMessage(targetConvId, assistantMsgId, (msg) => ({
              ...msg,
              status: msg.status === 'error' ? 'error' : 'done',
              thinkingDurationMs:
                msg.thinkingDurationMs != null
                  ? msg.thinkingDurationMs
                  : durationMs ?? null,
            }));
          }
          abortControllerRef.current = null;
          setIsGenerating(false);
        }
      };

      // Vòng lặp hiển thị câu trả lời mượt mà từng cụm ký tự thay vì đổ một cục
      revealTimerRef.current = setInterval(() => {
        if (pendingContentRef.current.length > 0) {
          const step = Math.max(
            2,
            Math.min(20, Math.ceil(pendingContentRef.current.length / 7))
          );
          const { head, rest } = takeSafeSlice(pendingContentRef.current, step);
          pendingContentRef.current = rest;

          if (head) {
            updateAssistantMessage(targetConvId, assistantMsgId, (msg) => ({
              ...msg,
              status: msg.status === 'thinking' ? 'answering' : msg.status,
              content: msg.content + head,
            }));
          }
        }
        finishIfReady();
      }, 24);

      try {
        const result = await chatService.pollMessage(
          { conversationId: targetConvId, message: userPromptText },
          {
            onThoughtDelta: (delta) => {
              if (!delta) return;
              updateAssistantMessage(targetConvId, assistantMsgId, (msg) => ({
                ...msg,
                thoughtsText: (msg.thoughtsText || '') + delta,
              }));
            },
            onContentDelta: (delta) => {
              if (!delta) return;
              const meta = activeMetaRef.current;
              if (meta && !meta.thinkingEnded) {
                meta.thinkingEnded = true;
                const durationMs = Date.now() - meta.thinkingStartMs;
                updateAssistantMessage(targetConvId, assistantMsgId, (msg) => ({
                  ...msg,
                  status: 'answering',
                  thinkingDurationMs: durationMs,
                }));
              }
              pendingContentRef.current += delta;
            },
            onStatus: (status) => {
              if (status === 'answering' || status === 'done') {
                const meta = activeMetaRef.current;
                if (meta && !meta.thinkingEnded) {
                  meta.thinkingEnded = true;
                  const durationMs = Date.now() - meta.thinkingStartMs;
                  updateAssistantMessage(targetConvId, assistantMsgId, (msg) => ({
                    ...msg,
                    status: status === 'answering' ? 'answering' : msg.status,
                    thinkingDurationMs: durationMs,
                  }));
                }
              }
            },
            onDone: () => {
              streamDoneRef.current = true;
              finishIfReady();
            },
          },
          { signal: controller.signal }
        );

        if (result?.cancelled) {
          return;
        }
      } catch (err) {
        clearRevealTimer();
        const remaining = pendingContentRef.current;
        pendingContentRef.current = '';
        streamDoneRef.current = true;
        abortControllerRef.current = null;
        activeMetaRef.current = null;

        const errText =
          err?.message ||
          'Đã xảy ra lỗi trong quá trình xử lý yêu cầu phản hồi từ AI.';

        updateAssistantMessage(targetConvId, assistantMsgId, (msg) => {
          const displayedContent = (msg.content || '') + remaining;
          if (displayedContent.trim().length > 0) {
            return {
              ...msg,
              status: 'error',
              content: displayedContent,
              errorMessage: errText,
              retryPayload: userPromptText,
            };
          }
          return {
            ...msg,
            status: 'error',
            content: errText,
            retryPayload: userPromptText,
          };
        });

        setIsGenerating(false);
      }
    },
    [clearRevealTimer, updateAssistantMessage]
  );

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

    const targetConvId = activeConversation?.id || activeId;

    // Cập nhật tin nhắn người dùng vào danh sách hội thoại
    setConversations((prev) =>
      prev.map((conv) => {
        if (conv.id !== targetConvId) return conv;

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

    await startAssistantResponse(targetConvId, trimmed);
  };

  // Thử lại tin nhắn bị lỗi
  const handleRetryMessage = async (failedMessage) => {
    if (isGenerating) return;

    const targetConvId = activeConversation?.id || activeId;
    if (!activeConversation) return;

    // Lấy context không chứa tin nhắn lỗi
    const contextWithoutError = activeConversation.messages.filter(
      (m) => m.id !== failedMessage.id
    );

    const lastUserMessage = [...contextWithoutError]
      .reverse()
      .find((m) => m.role === 'user');
    const retryPrompt = (
      failedMessage.retryPayload ||
      lastUserMessage?.content ||
      ''
    ).trim();

    if (!retryPrompt) return;

    // Xóa bong bóng lỗi cũ khỏi danh sách tin nhắn
    setConversations((prev) =>
      prev.map((conv) =>
        conv.id === targetConvId
          ? {
              ...conv,
              messages: contextWithoutError,
            }
          : conv
      )
    );

    await startAssistantResponse(targetConvId, retryPrompt);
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
        onStopGenerating={handleStopGenerating}
        onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onNewChat={handleNewChat}
      />
    </div>
  );
}
