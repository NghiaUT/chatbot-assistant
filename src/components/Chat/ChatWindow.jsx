import React, { useState } from 'react';
import { ChatHeader } from './ChatHeader';
import { MessageList } from './MessageList';
import { EmptyState } from './EmptyState';
import { ChatInput } from './ChatInput';

export function ChatWindow({
  conversation,
  isGenerating,
  onSendMessage,
  onRetryMessage,
  onStopGenerating,
  onToggleSidebar,
  theme,
  onToggleTheme,
  onNewChat,
}) {
  const [input, setInput] = useState('');

  const messages = conversation ? conversation.messages : [];
  const hasMessages = messages.length > 0;

  const handleSend = (text) => {
    onSendMessage(text);
    setInput('');
  };

  const handleSelectSuggestion = (promptText) => {
    setInput(promptText);
  };

  return (
    <main className="chat-main" aria-label="Cửa sổ hội thoại">
      <ChatHeader
        title={conversation?.title}
        onToggleSidebar={onToggleSidebar}
        theme={theme}
        onToggleTheme={onToggleTheme}
        onNewChat={onNewChat}
      />

      {hasMessages ? (
        <MessageList
          messages={messages}
          isGenerating={isGenerating}
          onRetry={onRetryMessage}
        />
      ) : (
        <EmptyState onSelectSuggestion={handleSelectSuggestion} />
      )}

      <ChatInput
        input={input}
        setInput={setInput}
        onSend={handleSend}
        isGenerating={isGenerating}
        onStopGenerating={onStopGenerating}
      />
    </main>
  );
}
