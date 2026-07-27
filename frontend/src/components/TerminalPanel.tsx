"use client";

import React, { useRef, useEffect } from "react";
import { Trash2, Terminal } from "lucide-react";

export interface LogEntry {
  id: string;
  timestamp: string;
  text: string;
  level: "info" | "success" | "warning" | "error" | "system";
}

interface TerminalPanelProps {
  logs: LogEntry[];
  onClear: () => void;
}

const LEVEL_COLORS: Record<string, { color: string; prefix: string }> = {
  info:    { color: "var(--text-secondary)", prefix: "ℹ" },
  success: { color: "var(--success-text)",    prefix: "✔" },
  warning: { color: "var(--warning-text)",    prefix: "⚠" },
  error:   { color: "var(--error-text)",      prefix: "✘" },
  system:  { color: "var(--text-muted)",      prefix: "▸" },
};

export const TerminalPanel: React.FC<TerminalPanelProps> = ({ logs, onClear }) => {
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="flex flex-col h-full" style={{ background: "var(--bg-panel)" }}>
      <div
        className="flex items-center justify-between px-3 py-1.5 flex-shrink-0"
        style={{ background: "var(--bg-surface)", borderBottom: "1px solid var(--border-default)" }}
      >
        <div className="flex items-center gap-2 text-[11px] font-medium" style={{ color: "var(--text-muted)" }}>
          <Terminal size={12} />
          <span>TERMINAL</span>
          <span className="text-[10px]" style={{ color: "var(--text-muted)" }}>{logs.length} lines</span>
        </div>
        {logs.length > 0 && (
          <button onClick={onClear} className="btn-ghost btn-icon-sm" title="Clear terminal">
            <Trash2 size={12} />
          </button>
        )}
      </div>

      <div ref={listRef} className="flex-1 overflow-y-auto font-mono text-xs leading-relaxed" style={{ background: "var(--bg-primary)" }}>
        <div className="p-3" style={{ minHeight: "100%" }}>
          {logs.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-2 text-center py-10">
              <Terminal size={24} style={{ opacity: 0.3, color: "var(--text-muted)" }} />
              <span style={{ color: "var(--text-muted)", fontSize: 11 }}>No terminal output yet</span>
              <span style={{ color: "var(--text-muted)", opacity: 0.6, fontSize: 10 }}>Build your agent to see logs here</span>
            </div>
          ) : (
            <div className="flex flex-col" style={{ gap: 1 }}>
              {logs.map((entry) => {
                const style = LEVEL_COLORS[entry.level] || LEVEL_COLORS.info;
                return (
                  <div key={entry.id} className="flex items-start gap-2" style={{ minHeight: 18 }}>
                    <span className="flex-shrink-0" style={{ color: style.color, width: 12, textAlign: "center", fontSize: 9 }}>
                      {style.prefix}
                    </span>
                    <span className="flex-shrink-0" style={{ color: "var(--text-subtle)", fontSize: 9, fontVariantNumeric: "tabular-nums" }}>
                      {entry.timestamp}
                    </span>
                    <span style={{ color: style.color, whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
                      {entry.text}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
