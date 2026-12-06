/**
 * Chat Service - Giao tiếp với Backend Express qua Polling (/api/chat & /api/chat/:jobId)
 */
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

function sanitizeConversationMessages(conversationMessages) {
  return (conversationMessages || [])
    .filter(
      (m) =>
        (m.role === 'user' || m.role === 'assistant') &&
        m.status !== 'error' &&
        m.status !== 'thinking' &&
        m.content &&
        m.content.trim().length > 0
    )
    .slice(-20)
    .map((m) => ({
      role: m.role,
      content: m.content.trim(),
    }));
}

function waitWithAbort(ms, signal) {
  if (signal?.aborted) {
    return Promise.resolve(false);
  }

  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve(true);
    }, ms);

    function onAbort() {
      clearTimeout(timer);
      resolve(false);
    }

    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

function cancelJobQuietly(jobId) {
  if (!jobId) return;
  fetch(`${API_BASE_URL}/api/chat/${encodeURIComponent(jobId)}`, {
    method: 'DELETE',
  }).catch(() => {});
}

function mapFetchError(err) {
  if (err?.name === 'TypeError' && err.message?.includes('fetch')) {
    return new Error(
      'Không thể kết nối đến máy chủ backend (http://localhost:3001). Vui lòng đảm bảo backend đang chạy.'
    );
  }
  return err;
}

function buildRequestPayload(payload) {
  // Khuyến nghị bảo mật: chỉ gửi { conversationId, message } để server quản lý lịch sử
  if (payload && !Array.isArray(payload) && typeof payload === 'object') {
    const trimmedMessage =
      typeof payload.message === 'string' ? payload.message.trim() : '';
    if (!trimmedMessage) {
      throw new Error('Không có tin nhắn hợp lệ để gửi đi.');
    }
    return {
      conversationId: payload.conversationId || 'default',
      message: trimmedMessage,
    };
  }

  // Tương thích ngược nếu truyền vào mảng tin nhắn
  const sanitizedContext = sanitizeConversationMessages(payload);
  if (sanitizedContext.length === 0) {
    throw new Error('Không có tin nhắn hợp lệ để gửi đi.');
  }
  return { messages: sanitizedContext };
}

export const chatService = {
  /**
   * Gửi hội thoại lên backend, nhận jobId và polling liên tục các delta reasoning + nội dung
   * @param {Array<{ role: string, content: string, status?: string }>} conversationMessages
   * @param {{
   *   onJobCreated?: (jobId: string) => void,
   *   onStatus?: (status: string) => void,
   *   onThoughtDelta?: (delta: string) => void,
   *   onContentDelta?: (delta: string) => void,
   *   onDone?: () => void,
   *   onError?: (err: Error) => void,
   * }} callbacks
   * @param {{ signal?: AbortSignal }} options
   */
  async pollMessage(payload, callbacks = {}, options = {}) {
    const {
      onJobCreated,
      onStatus,
      onThoughtDelta,
      onContentDelta,
      onDone,
      onError,
    } = callbacks;
    const { signal } = options;

    let requestBody;
    try {
      requestBody = buildRequestPayload(payload);
    } catch (err) {
      onError?.(err);
      throw err;
    }

    let jobId = null;

    try {
      const startRes = await fetch(`${API_BASE_URL}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
        signal,
      });

      const startData = await startRes.json().catch(() => null);

      if (!startRes.ok) {
        const errorMsg =
          startData?.error?.message ||
          `Máy chủ phản hồi với mã lỗi [${startRes.status}]. Vui lòng thử lại.`;
        const err = new Error(errorMsg);
        err.status = startRes.status;
        err.code = startData?.error?.code;
        throw err;
      }

      jobId = startData?.jobId;
      if (!jobId) {
        throw new Error('Máy chủ không trả về mã phiên xử lý (jobId).');
      }

      onJobCreated?.(jobId);
      onStatus?.(startData.status || 'thinking');

      let thoughtCursor = 0;
      let contentCursor = 0;
      let transientErrors = 0;
      let delay = Math.min(Math.max(startData.pollIntervalMs || 280, 150), 600);

      while (!signal?.aborted) {
        const shouldContinue = await waitWithAbort(delay, signal);
        if (!shouldContinue || signal?.aborted) {
          cancelJobQuietly(jobId);
          return { cancelled: true };
        }

        let pollRes;
        let pollData = null;

        try {
          const pollUrl = `${API_BASE_URL}/api/chat/${encodeURIComponent(
            jobId
          )}?thoughtCursor=${thoughtCursor}&contentCursor=${contentCursor}`;
          pollRes = await fetch(pollUrl, {
            method: 'GET',
            cache: 'no-store',
            signal,
          });
          pollData = await pollRes.json().catch(() => null);
        } catch (fetchErr) {
          if (fetchErr?.name === 'AbortError' || signal?.aborted) {
            cancelJobQuietly(jobId);
            return { cancelled: true };
          }
          transientErrors += 1;
          if (transientErrors > 3) {
            throw mapFetchError(fetchErr);
          }
          delay = 500 * transientErrors;
          continue;
        }

        if (!pollRes.ok) {
          // Lỗi 4xx (404, 429, 400...) dừng ngay; lỗi 5xx cho phép thử lại tối đa 3 lần
          if (pollRes.status >= 400 && pollRes.status < 500) {
            const errMsg =
              pollData?.error?.message ||
              `Máy chủ phản hồi với mã lỗi [${pollRes.status}]. Vui lòng thử lại.`;
            const err = new Error(errMsg);
            err.status = pollRes.status;
            err.code = pollData?.error?.code;
            throw err;
          }

          transientErrors += 1;
          if (transientErrors > 3) {
            const err = new Error(
              pollData?.error?.message ||
                `Lỗi kết nối máy chủ [${pollRes.status}]. Vui lòng thử lại.`
            );
            err.status = pollRes.status;
            throw err;
          }
          delay = 500 * transientErrors;
          continue;
        }

        transientErrors = 0;

        const hasThought = Array.isArray(pollData?.thoughtDeltas) && pollData.thoughtDeltas.length > 0;
        const hasContent = Array.isArray(pollData?.contentDeltas) && pollData.contentDeltas.length > 0;

        if (typeof pollData?.nextThoughtCursor === 'number') {
          thoughtCursor = pollData.nextThoughtCursor;
        }
        if (typeof pollData?.nextContentCursor === 'number') {
          contentCursor = pollData.nextContentCursor;
        }

        if (hasThought) {
          onThoughtDelta?.(pollData.thoughtDeltas.join(''));
        }
        if (hasContent) {
          onContentDelta?.(pollData.contentDeltas.join(''));
        }

        if (pollData?.status) {
          onStatus?.(pollData.status);
        }

        if (pollData?.status === 'done') {
          onDone?.();
          return { cancelled: false };
        }

        if (pollData?.status === 'cancelled') {
          return { cancelled: true };
        }

        if (pollData?.status === 'error') {
          const err = new Error(
            pollData?.error?.message ||
              'Đã xảy ra lỗi trong quá trình xử lý phản hồi từ AI.'
          );
          err.status = pollData?.error?.status;
          err.code = pollData?.error?.code;
          throw err;
        }

        delay = hasThought || hasContent ? 220 : Math.min(delay + 40, 450);
      }

      cancelJobQuietly(jobId);
      return { cancelled: true };
    } catch (err) {
      if (err?.name === 'AbortError' || signal?.aborted) {
        cancelJobQuietly(jobId);
        return { cancelled: true };
      }
      const mapped = mapFetchError(err);
      onError?.(mapped);
      throw mapped;
    }
  },

  /**
   * Wrapper tương thích ngược: gom toàn bộ phản hồi qua polling
   */
  async sendMessage(conversationMessages) {
    let fullContent = '';
    await this.pollMessage(conversationMessages, {
      onContentDelta: (delta) => {
        fullContent += delta;
      },
    });
    return {
      role: 'assistant',
      content: fullContent,
    };
  },
};
