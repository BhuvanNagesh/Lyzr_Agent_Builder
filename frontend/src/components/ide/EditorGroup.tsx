"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import Editor, { OnMount } from "@monaco-editor/react";
import { Play, Copy, RotateCcw, AlertTriangle, CheckCircle, X, Plus, FileCode, FileText, Sparkles, Wand2 } from "lucide-react";

export interface EditorTab {
  id: string;
  label: string;
  icon: React.ReactNode;
  content: string;
  language: "python" | "javascript" | "typescript" | "json" | "yaml" | "markdown" | "text";
  dirty: boolean;
  readOnly?: boolean;
  onSave?: () => void;
  onClose?: () => void;
}

interface EditorGroupProps {
  tabs: EditorTab[];
  activeTabId: string | null;
  onTabChange: (id: string) => void;
  onTabClose: (id: string, e?: React.MouseEvent) => void;
  onTabSave: (id: string, updates: Partial<EditorTab>) => void;
  onAddTab: () => void;
  onResetTab: (id: string) => void;
  onGenerateAgent: (code: string) => void;
  buildStatus: "idle" | "building" | "success" | "error";
  validationError: string | null;
  apiKey: string;
  builtAgent: any;
  apiKeys: any[];
  editorFontSize: number;
  editorFontFamily: string;
  editorFontLigatures: boolean;
}

export const EditorGroup: React.FC<EditorGroupProps> = ({
  tabs,
  activeTabId,
  onTabChange,
  onTabClose,
  onTabSave,
  onAddTab,
  onResetTab,
  onGenerateAgent,
  buildStatus,
  validationError,
  apiKey,
  editorFontSize,
  editorFontFamily,
  editorFontLigatures,
}) => {
  const [mounted, setMounted] = useState(false);
  const [editorLoading, setEditorLoading] = useState(true);
  const editorRef = useRef<any>(null);
  const activeTabRef = useRef(activeTabId);
  const onTabSaveRef = useRef(onTabSave);
  const onGenerateAgentRef = useRef(onGenerateAgent);
  const activeTab = tabs.find(t => t.id === activeTabId);

  activeTabRef.current = activeTabId;
  onTabSaveRef.current = onTabSave;
  onGenerateAgentRef.current = onGenerateAgent;

  useEffect(() => { setMounted(true); }, []);

  const handleEditorMount: OnMount = useCallback((editor) => {
    editorRef.current = editor;
    setEditorLoading(false);
  }, []);

  const handleEditorChange = useCallback((value: string | undefined) => {
    const id = activeTabRef.current;
    const save = onTabSaveRef.current;
    if (id && value !== undefined) {
      save(id, { content: value });
    }
  }, []);

  const handleGenerate = useCallback(() => {
    const editor = editorRef.current;
    if (editor) {
      onGenerateAgentRef.current(editor.getValue());
    }
  }, []);

  const handleReset = useCallback(() => {
    if (activeTabId) onResetTab(activeTabId);
  }, [activeTabId, onResetTab]);

  const handleCopy = useCallback(async () => {
    if (activeTab) {
      try {
        await navigator.clipboard.writeText(activeTab.content);
      } catch {
        const ta = document.createElement("textarea");
        ta.value = activeTab.content;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
    }
  }, [activeTab]);

  if (!mounted || tabs.length === 0) {
    return (
      <div className="editor-splash flex items-center justify-center h-full">
        <div className="flex flex-col items-center text-center max-w-sm px-8">
          <div className="w-16 h-16 rounded-xl bg-[var(--accent-light)] flex items-center justify-center mb-6 shadow-sm">
            <Sparkles size={28} className="text-[var(--brand)]" />
          </div>
          <h2 className="text-xl font-semibold mb-2" style={{ color: "rgba(255,255,255,0.9)" }}>
            Build Your First Agent
          </h2>
          <p className="text-sm mb-8" style={{ color: "rgba(255,255,255,0.5)" }}>
            Create an AI agent powered by Lyzr ADK. Edit <code className="font-mono px-1.5 py-0.5 rounded" style={{ background: "rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.7)" }}>agent.py</code>, configure settings, then deploy.
          </p>
          <button
            onClick={onAddTab}
            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white border-none cursor-pointer transition-all duration-200"
            style={{
              background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
              borderRadius: "var(--radius-md)",
              boxShadow: "0 4px 14px rgba(99, 102, 241, 0.3)",
            }}
            onMouseEnter={e => { e.currentTarget.style.boxShadow = "0 6px 20px rgba(99, 102, 241, 0.4)"; e.currentTarget.style.transform = "translateY(-1px)"; }}
            onMouseLeave={e => { e.currentTarget.style.boxShadow = "0 4px 14px rgba(99, 102, 241, 0.3)"; e.currentTarget.style.transform = "translateY(0)"; }}
          >
            <Plus size={16} />
            Create a New Agent
          </button>
          <p className="mt-6 text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>
            or press <kbd className="px-1.5 py-0.5 rounded" style={{ background: "rgba(255,255,255,0.08)", fontFamily: "var(--font-mono)" }}>Ctrl+N</kbd> to start
          </p>
        </div>
      </div>
    );
  }

  if (!activeTab) {
    return (
      <div className="editor-splash flex items-center justify-center h-full">
        <div className="flex flex-col items-center gap-4 text-center">
          <FileCode size={40} style={{ opacity: 0.3, color: "rgba(255,255,255,0.3)" }} />
          <span className="text-sm" style={{ color: "rgba(255,255,255,0.4)" }}>Select a file from the sidebar to start editing</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full" style={{ background: "var(--bg-editor)", borderRadius: "var(--radius-md)", overflow: "hidden", border: "1px solid var(--border-subtle)" }}>
      <div
        className="flex items-center px-2"
        style={{ height: "var(--editor-tab-height)", background: "var(--bg-tertiary)", borderBottom: "1px solid var(--border-subtle)" }}
      >
        <div className="flex items-center flex-1 min-w-0 overflow-x-auto gap-0">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`editor-tab ${tab.id === activeTabId ? "active" : ""} ${tab.dirty ? "dirty" : ""}`}
            >
              {tab.icon}
              <span className="truncate" style={{ maxWidth: 120 }}>{tab.label}</span>
              <span
                className="tab-close"
                onClick={e => onTabClose(tab.id, e)}
                role="button"
                tabIndex={-1}
              >
                <X size={10} />
              </span>
            </button>
          ))}
        </div>
        <button onClick={onAddTab} className="btn-ghost btn-icon-sm flex-shrink-0" title="New File" style={{ marginLeft: 4 }}>
          <Plus size={14} />
        </button>
      </div>

      <div
        className="flex items-center justify-between px-4 py-2"
        style={{ background: "var(--bg-tertiary)", borderBottom: "1px solid var(--border-subtle)" }}
      >
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium truncate" style={{ maxWidth: 200, color: "var(--text-primary)" }}>{activeTab.label}</span>
          {activeTab.dirty && <span className="w-2 h-2 rounded-full" style={{ background: "var(--warning-text)" }} />}
        </div>
        <div className="flex items-center gap-2">
          {validationError ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium border" style={{ background: "var(--error-bg)", borderColor: "var(--error-border)", color: "var(--error-text)" }}>
              <AlertTriangle size={11} /> AST Error
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium border" style={{ background: "var(--success-bg)", borderColor: "var(--success-border)", color: "var(--success-text)" }}>
              <CheckCircle size={11} /> Valid
            </span>
          )}
          <button onClick={handleCopy} className="btn-ghost btn-icon-sm" title="Copy Code">
            <Copy size={13} />
          </button>
          <button onClick={handleReset} className="btn-ghost btn-icon-sm" title="Reset to Template">
            <RotateCcw size={13} />
          </button>
          {activeTab.language === "python" && (
            <button
              onClick={handleGenerate}
              disabled={buildStatus === "building" || !!validationError}
              className="btn-primary px-4 py-1.5 text-sm gap-1.5"
              style={{ borderRadius: "var(--radius-md)" }}
            >
              {buildStatus === "building" ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Building...
                </>
              ) : (
                <>
                  <Wand2 size={13} /> Generate Agent
                </>
              )}
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 min-h-0 relative">
        {editorLoading && (
          <div className="absolute inset-0 flex items-center justify-center" style={{ background: "var(--bg-editor)" }}>
            <div className="flex flex-col items-center gap-4">
              <div className="w-8 h-8 border-2 border-[var(--brand)] border-t-transparent rounded-full animate-spin" />
              <span className="text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>Loading editor...</span>
            </div>
          </div>
        )}
        <Editor
          height="100%"
          defaultLanguage={activeTab.language}
          language={activeTab.language}
          theme="vs-dark"
          value={activeTab.content}
          onMount={handleEditorMount}
          onChange={handleEditorChange}
          loading={null}
          options={{
            fontSize: editorFontSize,
            fontFamily: editorFontFamily,
            fontLigatures: editorFontLigatures,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            automaticLayout: true,
            lineNumbers: "on",
            tabSize: 4,
            padding: { top: 16, bottom: 16 },
            readOnly: activeTab.readOnly || false,
            wordWrap: "on",
            bracketPairColorization: { enabled: true },
            guides: { bracketPairs: true },
            renderLineHighlight: "all",
            scrollbar: { vertical: "auto", horizontal: "auto" },
          }}
        />
      </div>

      {validationError && (
        <div className="flex items-start gap-2 px-4 py-2.5 text-sm border-t" style={{ background: "var(--error-bg)", borderColor: "var(--error-border)", color: "var(--error-text)" }}>
          <AlertTriangle size={14} className="flex-shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold">Validation Error: </span>
            <span>{validationError}</span>
          </div>
        </div>
      )}
    </div>
  );
};
