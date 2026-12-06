import React, { useState, useEffect, useRef, useMemo } from 'react';
import { parseReasoningSteps } from '../../utils/parseReasoningSteps';
import { MarkdownRenderer } from './MarkdownRenderer';

function formatDuration(ms) {
  if (typeof ms !== 'number' || ms <= 0) return null;
  return `${(ms / 1000).toFixed(1)}s`;
}

export function ReasoningPanel({ thoughtsText, status, thinkingDurationMs }) {
  const isThinking = status === 'thinking';
  const [isOpen, setIsOpen] = useState(isThinking);
  const userToggledRef = useRef(false);
  const bodyRef = useRef(null);

  const steps = useMemo(() => parseReasoningSteps(thoughtsText), [thoughtsText]);

  // Tự động mở khi đang suy nghĩ và tự động thu gọn khi chuyển sang trả lời/hoàn tất
  useEffect(() => {
    if (isThinking) {
      if (!userToggledRef.current) {
        setIsOpen(true);
      }
    } else if (!userToggledRef.current) {
      setIsOpen(false);
    }
  }, [isThinking]);

  // Cuộn nhẹ xuống bước suy luận mới nhất khi đang mở và nhận thêm suy nghĩ
  useEffect(() => {
    if (isOpen && isThinking && bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [steps.length, thoughtsText, isOpen, isThinking]);

  // Nếu không có suy nghĩ nào và cũng không còn ở trạng thái thinking -> không hiển thị hộp trống
  if (!isThinking && steps.length === 0) {
    return null;
  }

  const durationText = formatDuration(thinkingDurationMs);

  let summaryLabel = '';
  if (isThinking) {
    summaryLabel =
      steps.length > 0
        ? `Đang suy nghĩ · Bước ${steps.length}`
        : 'Đang suy nghĩ...';
  } else {
    const parts = [`${steps.length} bước`];
    if (durationText) parts.push(durationText);
    summaryLabel = `Quá trình suy luận · ${parts.join(' · ')}`;
  }

  const handleToggle = (e) => {
    const nextOpen = e.currentTarget.open;
    setIsOpen(nextOpen);
    if (nextOpen !== isThinking) {
      userToggledRef.current = true;
    }
  };

  return (
    <details
      className={`reasoning-panel ${isThinking ? 'is-thinking' : ''}`}
      open={isOpen}
      onToggle={handleToggle}
    >
      <summary className="reasoning-summary">
        <span className="reasoning-summary-text">
          {isThinking && <span className="reasoning-live-dot" aria-hidden="true" />}
          <span>{summaryLabel}</span>
        </span>
      </summary>

      <div ref={bodyRef} className="reasoning-body">
        {isThinking && steps.length === 0 ? (
          <div className="reasoning-placeholder">Đang phân tích câu hỏi...</div>
        ) : (
          <ol className="reasoning-steps-list">
            {steps.map((step, idx) => {
              const isLatest = isThinking && idx === steps.length - 1;
              return (
                <li
                  key={step.id}
                  className={`reasoning-step ${isLatest ? 'is-active' : ''}`}
                >
                  <div className="reasoning-step-title">{step.title}</div>
                  {step.body && (
                    <div className="reasoning-step-body">
                      <MarkdownRenderer content={step.body} />
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </details>
  );
}
