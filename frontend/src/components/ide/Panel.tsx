"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { ChevronUp, X, Terminal, Bug, MessageSquare } from "lucide-react";

export interface PanelTab {
  id: string;
  label: string;
  icon: React.ReactNode;
  component?: React.ReactNode;
  badge?: string;
}

interface PanelProps {
  tabs: PanelTab[];
  activeTabId: string;
  onTabChange: (id: string) => void;
  height: number;
  onHeightChange: (h: number) => void;
  minimized: boolean;
  onMinimizeToggle: () => void;
}

const EMPTY_STATES: Record<string, { title: string; desc: string }> = {
  output: { title: "No Output Yet", desc: "Run your agent to see output here" },
  problems: { title: "No Problems", desc: "Your code looks clean — no issues detected" },
  sandboxchat: { title: "Chat with Your Agent", desc: "Start a conversation once your agent is deployed" },
};

export const Panel: React.FC<PanelProps> = ({
  tabs,
  activeTabId,
  onTabChange,
  height,
  onHeightChange,
  minimized,
  onMinimizeToggle,
}) => {
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    if (dragging) {
      const handleMouseMove = (e: MouseEvent) => {
        const newHeight = window.innerHeight - e.clientY;
        onHeightChange(Math.max(40, newHeight));
      };
      const handleMouseUp = () => setDragging(false);
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
      return () => {
        window.removeEventListener("mousemove", handleMouseMove);
        window.removeEventListener("mouseup", handleMouseUp);
      };
    }
  }, [dragging, onHeightChange]);

  if (minimized) {
    return (
      <button
        onClick={onMinimizeToggle}
        className="flex items-center justify-center w-full py-1.5 cursor-pointer border-none"
        style={{ background: "var(--bg-panel)", borderTop: "1px solid var(--border-subtle)", borderRadius: "0 0 var(--radius-md) var(--radius-md)" }}
      >
        <ChevronUp size={13} style={{ color: "var(--text-muted)" }} />
      </button>
    );
  }

  const activeTab = tabs.find(t => t.id === activeTabId);
  const empty = EMPTY_STATES[activeTabId];

  const hasContent = activeTab?.component !== undefined;

  return (
    <div
      className="flex flex-col"
      style={{
        height,
        minHeight: 40,
        background: "var(--bg-panel)",
        borderTop: "1px solid var(--border-subtle)",
        borderRadius: "var(--radius-md) var(--radius-md) 0 0",
        overflow: "hidden",
      }}
    >
      <div
        className="flex items-center justify-center h-1.5 cursor-ns-resize select-none flex-shrink-0"
        onMouseDown={() => setDragging(true)}
        style={{ background: "transparent" }}
      >
        <div className="w-14 h-1 rounded-full transition-all duration-150" style={{ background: dragging ? "var(--brand)" : "var(--border-default)" }} />
      </div>

      <div className="flex items-center px-3 pt-1 gap-1 flex-shrink-0" style={{ background: "var(--bg-panel)" }}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className="relative inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium border-none cursor-pointer transition-all duration-150"
            style={{
              background: tab.id === activeTabId ? "var(--bg-primary)" : "transparent",
              color: tab.id === activeTabId ? "var(--text-primary)" : "var(--text-muted)",
              borderRadius: "var(--radius-sm) var(--radius-sm) 0 0",
              boxShadow: tab.id === activeTabId ? "var(--shadow-sm)" : "none",
            }}
          >
            {tab.icon}
            {tab.label}
            {tab.badge && (
              <span className="badge badge-brand text-[9px] ml-0.5">{tab.badge}</span>
            )}
          </button>
        ))}
        <div className="flex-1" />
        <button onClick={onMinimizeToggle} className="btn-ghost btn-icon-sm" title="Minimize Panel (Ctrl+J)">
          <ChevronUp size={12} />
        </button>
      </div>

      <div className="flex-1 overflow-hidden" style={{ background: "var(--bg-primary)", borderTop: "1px solid var(--border-subtle)" }}>
        {hasContent ? (
          activeTab?.component
        ) : empty ? (
          <div className="flex flex-col items-center justify-center h-full gap-3 px-6 text-center">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: "var(--bg-tertiary)" }}>
              <MessageSquare size={18} style={{ color: "var(--text-muted)" }} />
            </div>
            <div>
              <p className="text-sm font-medium mb-0.5" style={{ color: "var(--text-secondary)" }}>{empty.title}</p>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>{empty.desc}</p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full gap-3 px-6 text-center">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: "var(--bg-tertiary)" }}>
              <Terminal size={18} style={{ color: "var(--text-muted)" }} />
            </div>
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>Select a panel tab above</p>
          </div>
        )}
      </div>
    </div>
  );
};
