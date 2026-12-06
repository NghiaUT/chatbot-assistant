import React, { useState, useCallback, useMemo, memo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { Copy, Check } from 'lucide-react';
import { normalizeMathMarkdown } from '../../utils/normalizeMathMarkdown';

function extractTextContent(node) {
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractTextContent).join('');
  }
  if (React.isValidElement(node) && node.props?.children !== undefined) {
    return extractTextContent(node.props.children);
  }
  return '';
}

function CodeBlock({ language, codeText }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(codeText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Bỏ qua nếu clipboard không khả dụng
    }
  }, [codeText]);

  return (
    <div className="code-block">
      <div className="code-block-header">
        <span className="code-block-lang">{language || 'text'}</span>
        <button
          type="button"
          className="copy-code-btn"
          onClick={handleCopy}
          aria-label="Sao chép đoạn mã"
        >
          {copied ? <Check size={13} /> : <Copy size={13} />}
          <span>{copied ? 'Đã sao chép' : 'Sao chép'}</span>
        </button>
      </div>
      <pre>
        <code>{codeText}</code>
      </pre>
    </div>
  );
}

const markdownComponents = {
  a({ node, ...props }) {
    return <a {...props} target="_blank" rel="noopener noreferrer" />;
  },
  table({ node, children, ...props }) {
    return (
      <div className="markdown-table-wrapper">
        <table {...props}>{children}</table>
      </div>
    );
  },
  pre({ node, children }) {
    const childArray = React.Children.toArray(children);
    const codeEl = childArray[0];
    if (React.isValidElement(codeEl)) {
      const className = codeEl.props?.className || '';
      const langMatch = /language-([^\s]+)/.exec(className);
      const language = langMatch ? langMatch[1] : '';
      const codeText = extractTextContent(codeEl.props?.children).replace(/\n$/, '');
      return <CodeBlock language={language} codeText={codeText} />;
    }
    return <pre>{children}</pre>;
  },
  code({ node, className, children, ...props }) {
    return (
      <code className={`inline-code ${className || ''}`.trim()} {...props}>
        {children}
      </code>
    );
  },
};

const REMARK_PLUGINS = [remarkGfm, remarkMath];
const REHYPE_PLUGINS = [[rehypeKatex, { throwOnError: false, strict: 'ignore' }]];

export const MarkdownRenderer = memo(function MarkdownRenderer({
  content,
  isStreaming = false,
  className = '',
}) {
  const normalizedContent = useMemo(
    () => normalizeMathMarkdown(content),
    [content]
  );

  if (!normalizedContent) {
    return null;
  }

  return (
    <div className={`markdown-body ${className}`.trim()}>
      <ReactMarkdown
        remarkPlugins={REMARK_PLUGINS}
        rehypePlugins={REHYPE_PLUGINS}
        components={markdownComponents}
      >
        {normalizedContent}
      </ReactMarkdown>
      {isStreaming && <span className="streaming-caret" aria-hidden="true" />}
    </div>
  );
});
