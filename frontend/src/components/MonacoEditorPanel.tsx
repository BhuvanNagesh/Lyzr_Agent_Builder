"use client";

import React, { useState, useEffect, useRef } from "react";
import Editor, { OnMount } from "@monaco-editor/react";
import { Code2, Copy, RotateCcw, AlertTriangle, CheckCircle, Play } from "lucide-react";

interface MonacoEditorPanelProps {
  code: string;
  onChangeCode: (newCode: string) => void;
  validationError: string | null;
  onGenerate: () => void;
  onReset: () => void;
  isBuilding: boolean;
}

export const MonacoEditorPanel: React.FC<MonacoEditorPanelProps> = ({
  code, onChangeCode, validationError, onGenerate, onReset, isBuilding,
}) => {
  const [copied, setCopied] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [isDark, setIsDark] = useState(true);
  const editorRef = useRef<any>(null);

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    const observer = new MutationObserver(() => {
      const html = document.documentElement;
      setIsDark(html.classList.contains("dark") || html.getAttribute("data-theme") === "dark");
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme"] });
    setIsDark(document.documentElement.classList.contains("dark") || document.documentElement.getAttribute("data-theme") === "dark");
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (editorRef.current) {
      const cur = editorRef.current.getValue();
      if (cur !== code && !editorRef.current.hasWidgetFocus()) {
        editorRef.current.setValue(code);
      }
    }
  }, [code]);

  const handleEditorMount: OnMount = (editor) => {
    editorRef.current = editor;
  };

  function handleCopy() {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="flex flex-col h-full bg-[var(--bg-tertiary)]">
      <div className="flex items-center justify-between border-b border-[var(--border-primary)] px-3 py-1.5 bg-[var(--panel-bg)]">
        <div className="flex items-center gap-2">
          <Code2 size={15} className="text-[var(--brand)]" />
          <span className="font-medium text-sm text-[var(--text-primary)]">agent.py — Lyzr ADK Specification</span>
          {validationError ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium border border-[var(--error-border)] bg-[var(--error-bg)] text-[var(--error)]">
              <AlertTriangle size={10} /> AST Error
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium border border-[var(--success-border)] bg-[var(--success-bg)] text-[var(--success)]">
              <CheckCircle size={10} /> Valid AST
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <button onClick={handleCopy} className="btn-ghost btn-icon p-1.5" title="Copy"><Copy size={11} /> {copied ? "Copied!" : "Copy"}</button>
          <button onClick={onReset} className="btn-ghost btn-icon p-1.5" title="Reset"><RotateCcw size={11} /> Reset</button>
        </div>
      </div>

      <div className="flex-1 min-h-0">
        {mounted ? (
          <Editor
            height="100%"
            defaultLanguage="python"
            language="python"
            theme={isDark ? "vs-dark" : "light"}
            value={code}
            onMount={handleEditorMount}
            onChange={value => onChangeCode(value ?? "")}
            loading={
              <div className="flex items-center justify-center h-full bg-[var(--bg-tertiary)] text-[var(--text-muted)] text-sm font-mono gap-2">
                <div className="w-4 h-4 border-2 border-[var(--brand)] border-t-transparent rounded-full animate-spin" />
                Loading Python Editor...
              </div>
            }
            options={{
              fontSize: 13,
              minimap: { enabled: false },
              scrollBeyondLastLine: false,
              automaticLayout: true,
              lineNumbers: "on",
              tabSize: 4,
              padding: { top: 12, bottom: 12 },
              fontFamily: "var(--font-mono)",
              wordWrap: "on",
              bracketPairColorization: { enabled: true },
              guides: { bracketPairs: true },
              renderLineHighlight: "all",
            }}
          />
        ) : (
          <div className="flex items-center justify-center h-full bg-[var(--bg-tertiary)] text-[var(--text-muted)] text-sm font-mono gap-2">
            <div className="w-4 h-4 border-2 border-[var(--brand)] border-t-transparent rounded-full animate-spin" />
            Initializing Editor...
          </div>
        )}
      </div>

      {validationError && (
        <div className="border-t border-[var(--error-border)] bg-[var(--error-bg)] px-3 py-2 text-[var(--error)] text-sm">
          <div className="flex items-start gap-2">
            <AlertTriangle size={14} className="flex-shrink-0 mt-0.5" />
            <div><strong>AST Validation:</strong> {validationError}</div>
          </div>
        </div>
      )}

      <div className="border-t border-[var(--border-primary)] px-3 py-2 bg-[var(--panel-bg)] flex items-center justify-between gap-3">
        <span className="text-xs text-[var(--text-muted)]">Clicking Generate compiles AST and posts to Lyzr Agent Platform.</span>
        <button
          onClick={onGenerate}
          disabled={isBuilding || !!validationError}
          className="btn-primary px-4 py-1.5 text-sm gap-1"
        >
          {isBuilding ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Building...
            </>
          ) : (
            <>
              <Play size={12} fill="white" /> Generate Agent
            </>
          )}
        </button>
      </div>
    </div>
  );
};