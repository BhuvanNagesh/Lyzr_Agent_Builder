"use client";

import React, { useRef, useCallback, useEffect, useState, useMemo } from "react";

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  fileName?: string;
  minHeight?: string;
  maxHeight?: string;
  placeholder?: string;
}

// Syntax highlighting token styles - VS Code inspired colors (light text on dark bg)
const TOKEN_STYLES: Record<string, React.CSSProperties> = {
  comment: { color: "#6A9955", fontStyle: "italic" },
  string: { color: "#CE9178" },
  keyword: { color: "#C586C0", fontWeight: 500 },
  builtin: { color: "#4EC9B0" },
  decorator: { color: "#DCDCAA" },
  number: { color: "#B5CEA8" },
  function: { color: "#DCDCAA" },
  constant: { color: "#9CDCFE", fontWeight: 600 },
  default: { color: "#D4D4D4" },
};

// Simple syntax highlighter for Python - returns array of styled spans
function highlightPython(code: string): React.ReactNode[] {
  if (!code) return [];

  // Tokenize the code
  const tokens: Array<{ type: string; content: string }> = [];
  let remaining = code;

  // Regex patterns in order of priority
  const patterns = [
    { type: "comment", regex: /^(#[^\n]*)/ },
    { type: "string", regex: /^("""[\s\S]*?""")/ },
    { type: "string", regex: /^('''[\s\S]*?''')/ },
    { type: "string", regex: /^("(?:[^"\\]|\\.)*")/ },
    { type: "string", regex: /^('(?:[^'\\]|\\.)*')/ },
    { type: "keyword", regex: /^\b(def|class|if|elif|else|for|while|try|except|finally|with|as|import|from|return|yield|lambda|pass|break|continue|raise|assert|global|nonlocal|del|in|is|not|and|or|True|False|None|self|super|async|await)\b/ },
    { type: "builtin", regex: /^\b(print|len|str|int|float|bool|list|dict|set|tuple|range|enumerate|zip|map|filter|sum|max|min|abs|open|input|type|isinstance|hasattr|getattr|setattr|BaseModel|Field|Optional|List|Dict|Any|Enum)\b/ },
    { type: "decorator", regex: /^(@\w+)/ },
    { type: "number", regex: /^(\b\d+\.?\d*\b)/ },
    { type: "function", regex: /^\b(def|class)\s+(\w+)/ },
    { type: "constant", regex: /^([A-Z_][A-Z0-9_]*)\s*=/ },
    { type: "default", regex: /^(\s+|\S)/ },
  ];

  while (remaining.length > 0) {
    let matched = false;
    for (const { type, regex } of patterns) {
      const match = remaining.match(regex);
      if (match) {
        const content = match[0];
        tokens.push({ type, content });
        remaining = remaining.slice(content.length);
        matched = true;
        break;
      }
    }
    if (!matched) {
      // Fallback: consume one character
      tokens.push({ type: "default", content: remaining[0] });
      remaining = remaining.slice(1);
    }
  }

  // Render tokens as styled spans
  return tokens.map((token, i) => {
    const style = TOKEN_STYLES[token.type] || TOKEN_STYLES.default;
    return <span key={i} style={style}>{token.content}</span>;
  });
}

export function CodeEditor({
  value,
  onChange,
  fileName = "untitled.py",
  minHeight = "320px",
  maxHeight = "500px",
  placeholder = "",
}: CodeEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);
  const [focused, setFocused] = useState(false);

  const lineCount = useMemo(() => (value.match(/\n/g) || []).length + 1, [value]);

  useEffect(() => {
    if (gutterRef.current && textareaRef.current) {
      gutterRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  }, []);

  const handleScroll = useCallback(() => {
    if (gutterRef.current && textareaRef.current) {
      gutterRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  }, []);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      onChange(e.target.value);
    },
    [onChange]
  );

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const ta = e.currentTarget;
      const start = ta.selectionStart;
      const end = ta.selectionEnd;
      const newVal = value.slice(0, start) + "    " + value.slice(end);
      onChange(newVal);
      requestAnimationFrame(() => {
        ta.selectionStart = ta.selectionEnd = start + 4;
      });
    }
  }, [value, onChange]);

  return (
    <div
      className="code-editor"
      style={{
        borderRadius: "var(--radius-lg)",
        border: "1.5px solid var(--border-default)",
        overflow: "hidden",
        background: "#1e1e1e", // VS Code dark editor background - always dark
        minHeight,
        maxHeight,
        display: "flex",
        flexDirection: "column",
        boxShadow: focused ? "0 0 0 2px var(--accent-glow)" : "var(--shadow-sm)",
        transition: "box-shadow 0.2s",
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "6px 12px",
          background: "#252526", // VS Code title bar
          borderBottom: "1px solid #3c3c3c",
          userSelect: "none",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#4ec9b0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="16 18 22 12 16 6" />
            <polyline points="8 6 2 12 8 18" />
          </svg>
          <span
            style={{
              fontSize: 12,
              fontWeight: 600,
              color: "#cccccc",
              fontFamily: "var(--font-mono)",
            }}
          >
            {fileName}
          </span>
        </div>
        <span
          style={{
            fontSize: 11,
            color: "#808080",
            fontFamily: "var(--font-mono)",
          }}
        >
          Python
        </span>
      </div>

      {/* Code area */}
      <div
        style={{
          display: "flex",
          flex: 1,
          position: "relative",
          minHeight: 0,
          overflow: "hidden",
        }}
      >
        {/* Line numbers gutter */}
        <div
          ref={gutterRef}
          style={{
            width: 48,
            flexShrink: 0,
            padding: "8px 0",
            textAlign: "right",
            overflow: "hidden",
            userSelect: "none",
            borderRight: "1px solid #3c3c3c",
            background: "#252526",
          }}
        >
          {Array.from({ length: lineCount }, (_, i) => (
            <div
              key={i}
              style={{
                height: "20px",
                lineHeight: "20px",
                paddingRight: 12,
                fontSize: 12,
                fontFamily: "var(--font-mono)",
                color: "#858585",
                opacity: 0.6,
              }}
            >
              {i + 1}
            </div>
          ))}
        </div>

        {/* Textarea - transparent background for overlay approach */}
        <textarea
          ref={textareaRef}
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onScroll={handleScroll}
          placeholder={placeholder}
          spellCheck={false}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          wrap="off"
          style={{
            flex: 1,
            padding: "8px 12px",
            fontSize: 13,
            lineHeight: "20px",
            fontFamily: "var(--font-mono)",
            color: "#d4d4d4", // VS Code editor foreground - always light
            background: "transparent",
            border: "none",
            outline: "none",
            resize: "none",
            minHeight: 0,
            tabSize: 4,
            whiteSpace: "pre",
            overflow: "auto",
            caretColor: "#4ec9b0",
          }}
        />

        {/* Syntax highlighted overlay - positioned behind textarea */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 48, // gutter width
            right: 0,
            bottom: 0,
            padding: "8px 12px",
            fontSize: 13,
            lineHeight: "20px",
            fontFamily: "var(--font-mono)",
            color: "#d4d4d4", // VS Code editor foreground - always light
            background: "transparent",
            pointerEvents: "none",
            overflow: "auto",
            whiteSpace: "pre-wrap",
            wordBreak: "break-word",
            zIndex: -1,
          }}
        >
          {highlightPython(value)}
        </div>
      </div>
    </div>
  );
}