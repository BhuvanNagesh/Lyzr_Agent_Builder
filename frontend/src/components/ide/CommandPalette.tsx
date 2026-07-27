"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { X, ChevronRight, Terminal, Bug, Search, FileCode, Play, Key, Settings, Zap, Plus, Globe, Bell, Rocket, Trash2 } from "lucide-react";

interface CommandItem {
  id: string;
  title: string;
  description?: string;
  icon: React.ReactNode;
  shortcut?: string;
  category: string;
  action: () => void;
  keywords: string[];
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  builtAgent: any;
  apiKeys: any[];
  onNewAgent: () => void;
  onOpenApiKeys: () => void;
  onOpenSettings: () => void;
  onGenerateAgent: () => void;
  onDeployAgent: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  builtAgent,
  apiKeys,
  onNewAgent,
  onOpenApiKeys,
  onOpenSettings,
  onGenerateAgent,
  onDeployAgent,
}) => {
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const commands = useMemo<CommandItem[]>(() => [
    { id: "new-agent", title: "New Agent", description: "Create a new agent configuration", icon: <Plus size={14} />, shortcut: "Ctrl+N", category: "Agent", action: onNewAgent, keywords: ["new", "create", "agent", "fresh"] },
    { id: "generate-agent", title: "Generate Agent", description: "Build and validate agent on Lyzr platform", icon: <Play size={14} />, shortcut: "Ctrl+Enter", category: "Agent", action: onGenerateAgent, keywords: ["generate", "build", "compile", "validate", "agent"] },
    { id: "deploy-agent", title: "Deploy Agent", description: "Deploy agent to production endpoint", icon: <Rocket size={14} />, category: "Agent", action: onDeployAgent, keywords: ["deploy", "publish", "production", "live"] },
    { id: "api-keys", title: "Manage API Keys", description: "Configure LLM provider and Lyzr API keys", icon: <Key size={14} />, shortcut: "Ctrl+K", category: "Configuration", action: onOpenApiKeys, keywords: ["api", "keys", "credentials", "llm", "openai", "gemini"] },
    { id: "settings", title: "Open Settings", description: "Open IDE settings", icon: <Settings size={14} />, shortcut: "Ctrl+,", category: "Configuration", action: onOpenSettings, keywords: ["settings", "preferences", "config"] },
    { id: "toggle-sidebar", title: "Toggle Sidebar", description: "Show/hide sidebar", icon: <ChevronRight size={14} />, shortcut: "Ctrl+B", category: "View", action: () => {}, keywords: ["sidebar", "explorer", "toggle", "hide", "show"] },
    { id: "toggle-panel", title: "Toggle Panel", description: "Show/hide bottom panel", icon: <Terminal size={14} />, shortcut: "Ctrl+J", category: "View", action: () => {}, keywords: ["panel", "terminal", "output", "problems", "toggle"] },
    { id: "command-palette", title: "Show All Commands", description: "Open command palette", icon: <Search size={14} />, shortcut: "Ctrl+Shift+P", category: "General", action: () => {}, keywords: ["command", "palette", "commands", "all"] },
    { id: "open-agent-py", title: "Open agent.py", description: "Open agent specification file", icon: <FileCode size={14} />, category: "File", action: () => {}, keywords: ["agent", "py", "python", "spec", "file"] },
    { id: "sandbox-chat", title: "Focus Sandbox Chat", description: "Open interactive agent sandbox", icon: <Terminal size={14} />, category: "Debug", action: () => {}, keywords: ["sandbox", "chat", "test", "debug", "interactive"] },
    { id: "view-output", title: "View Output", description: "Show output panel", icon: <Terminal size={14} />, category: "View", action: () => {}, keywords: ["output", "logs", "console"] },
    { id: "view-problems", title: "View Problems", description: "Show problems panel", icon: <Bug size={14} />, category: "View", action: () => {}, keywords: ["problems", "errors", "warnings", "issues"] },
    { id: "view-terminal", title: "View Terminal", description: "Show integrated terminal", icon: <Terminal size={14} />, shortcut: "Ctrl+`", category: "View", action: () => {}, keywords: ["terminal", "shell", "bash", "command line"] },
    { id: "toggle-zen", title: "Toggle Zen Mode", description: "Distraction-free editing", icon: <Zap size={14} />, shortcut: "Ctrl+K Z", category: "View", action: () => {}, keywords: ["zen", "focus", "distraction", "fullscreen"] },
  ], [builtAgent, onNewAgent, onGenerateAgent, onDeployAgent, onOpenApiKeys, onOpenSettings]);

  const filteredCommands = useMemo(() => {
    if (!query.trim()) return commands;
    const q = query.toLowerCase();
    return commands.filter(cmd =>
      cmd.title.toLowerCase().includes(q) ||
      cmd.description?.toLowerCase().includes(q) ||
      cmd.keywords.some(k => k.toLowerCase().includes(q)) ||
      cmd.shortcut?.toLowerCase().includes(q)
    );
  }, [commands, query]);

  useEffect(() => {
    setQuery("");
    setSelectedIndex(0);
    inputRef.current?.focus();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") { onClose(); return; }
      if (e.key === "ArrowDown") { e.preventDefault(); setSelectedIndex(i => Math.min(i + 1, filteredCommands.length - 1)); }
      if (e.key === "ArrowUp") { e.preventDefault(); setSelectedIndex(i => Math.max(i - 1, 0)); }
      if (e.key === "Enter") {
        e.preventDefault();
        filteredCommands[selectedIndex]?.action();
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, filteredCommands, selectedIndex, onClose]);

  useEffect(() => {
    const selected = listRef.current?.querySelector(`[data-index="${selectedIndex}"]`);
    selected?.scrollIntoView({ block: "nearest" });
  }, [selectedIndex]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[999] flex items-start justify-center"
      style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)" }}
      onClick={onClose}
    >
      <div
        className="flex flex-col"
        style={{
          width: 580,
          maxHeight: 420,
          marginTop: "10vh",
          background: "var(--bg-surface)",
          borderRadius: "var(--radius-lg)",
          boxShadow: "var(--shadow-xl)",
          border: "1px solid var(--border-subtle)",
          overflow: "hidden",
        }}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3" style={{ borderBottom: "1px solid var(--border-default)" }}>
          <Search size={16} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setSelectedIndex(0); }}
            placeholder="Search commands..."
            className="flex-1 border-none outline-none text-sm"
            style={{ background: "transparent", color: "var(--text-primary)" }}
            autoFocus
          />
          <kbd style={{ fontFamily: "var(--font-mono)", fontSize: 10, padding: "2px 6px", borderRadius: "var(--radius-xs)", background: "var(--bg-tertiary)", color: "var(--text-muted)", border: "1px solid var(--border-subtle)" }}>Esc</kbd>
        </div>

        <div ref={listRef} className="flex-1 overflow-y-auto" style={{ maxHeight: 340 }}>
          {filteredCommands.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 px-6 text-center gap-2">
              <Search size={28} style={{ color: "var(--text-muted)", opacity: 0.3 }} />
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>No results for "{query}"</p>
            </div>
          ) : (
            <div className="flex flex-col py-1.5">
              {filteredCommands.map((cmd, index) => (
                <button
                  key={cmd.id}
                  data-index={index}
                  onClick={() => { cmd.action(); onClose(); }}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className="flex items-center gap-3 w-full text-left px-4 py-2.5 border-none cursor-pointer transition-all duration-75"
                  style={{
                    background: index === selectedIndex ? "var(--accent-light)" : "transparent",
                    color: "var(--text-primary)",
                  }}
                >
                  <span className="flex items-center justify-center flex-shrink-0" style={{ width: 20, height: 20, color: "var(--text-muted)" }}>
                    {cmd.icon}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">{cmd.title}</div>
                    {cmd.description && (
                      <div className="text-[11px] truncate mt-0.5" style={{ color: "var(--text-muted)" }}>{cmd.description}</div>
                    )}
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {cmd.shortcut && (
                      <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded" style={{ background: "var(--bg-tertiary)", color: "var(--text-muted)" }}>
                        {cmd.shortcut}
                      </kbd>
                    )}
                    <span className="text-[10px] font-medium uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                      {cmd.category}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
