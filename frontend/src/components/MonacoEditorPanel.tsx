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
  const editorRef = useRef<any>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Sync editor value when code prop changes externally (e.g. preset applied), without resetting user typing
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
    <div style={{ display: "flex", flexDirection: "column", height: "100%", borderRadius: 16, border: "1px solid #e2e8f0", background: "white", overflow: "hidden", boxShadow: "0 8px 24px -18px rgba(15,23,42,0.12)" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid #e2e8f0", background: "#f8fafc", padding: "10px 16px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Code2 size={15} color="#6366f1" />
          <span style={{ fontSize: 12, fontWeight: 700, color: "#1e293b" }}>agent.py — Lyzr ADK Specification</span>
          {validationError ? (
            <span style={{ display: "inline-flex", alignItems: "center", gap: 4, borderRadius: 9999, background: "#fff1f2", padding: "2px 8px", fontSize: 10, fontWeight: 700, color: "#e11d48", border: "1px solid #fecdd3" }}>
              <AlertTriangle size={10} /> Validation Alert
            </span>
          ) : (
            <span style={{ display: "inline-flex", alignItems: "center", gap: 4, borderRadius: 9999, background: "#f0fdf4", padding: "2px 8px", fontSize: 10, fontWeight: 700, color: "#16a34a", border: "1px solid #bbf7d0" }}>
              <CheckCircle size={10} /> Valid AST
            </span>
          )}
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          <button
            onClick={handleCopy}
            style={{ display: "inline-flex", alignItems: "center", gap: 4, borderRadius: 8, border: "1px solid #e2e8f0", background: "white", padding: "5px 10px", fontSize: 11, fontWeight: 600, color: "#475569", cursor: "pointer" }}
          >
            <Copy size={11} /> {copied ? "Copied!" : "Copy"}
          </button>
          <button
            onClick={onReset}
            style={{ display: "inline-flex", alignItems: "center", gap: 4, borderRadius: 8, border: "1px solid #e2e8f0", background: "white", padding: "5px 10px", fontSize: 11, fontWeight: 600, color: "#475569", cursor: "pointer" }}
          >
            <RotateCcw size={11} /> Reset
          </button>
        </div>
      </div>

      {/* Monaco Editor */}
      <div style={{ flex: 1, minHeight: 300, background: "#1e1e1e" }}>
        {mounted ? (
          <Editor
            height="100%"
            defaultLanguage="python"
            language="python"
            theme="vs-dark"
            value={code}
            onMount={handleEditorMount}
            onChange={value => onChangeCode(value ?? "")}
            loading={
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", background: "#1e1e1e", color: "#64748b", fontSize: 12, fontFamily: "monospace", gap: 8 }}>
                <span style={{ width: 14, height: 14, border: "2px solid #6366f1", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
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
              fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
            }}
          />
        ) : (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", background: "#1e1e1e", color: "#64748b", fontSize: 12, fontFamily: "monospace", gap: 8 }}>
            <span style={{ width: 14, height: 14, border: "2px solid #6366f1", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
            Initializing Editor...
          </div>
        )}
      </div>

      {/* Validation Error Banner */}
      {validationError && (
        <div style={{ borderTop: "1px solid #fecdd3", background: "#fff1f2", padding: "10px 16px", display: "flex", alignItems: "flex-start", gap: 8, fontSize: 12, color: "#e11d48" }}>
          <AlertTriangle size={14} style={{ flexShrink: 0, marginTop: 1 }} />
          <div>
            <strong>AST Validation:</strong> {validationError}
          </div>
        </div>
      )}

      {/* Footer: Generate Button */}
      <div style={{ borderTop: "1px solid #e2e8f0", padding: "12px 16px", background: "white", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
        <span style={{ fontSize: 11, color: "#94a3b8" }}>
          Clicking Generate compiles AST and posts to Lyzr Agent Platform.
        </span>
        <button
          onClick={onGenerate}
          disabled={isBuilding || !!validationError}
          style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            borderRadius: 12, background: "linear-gradient(to right, #6366f1, #4338ca)",
            border: "none", padding: "10px 22px", fontSize: 13, fontWeight: 700,
            color: "white", cursor: isBuilding || !!validationError ? "not-allowed" : "pointer",
            opacity: isBuilding || !!validationError ? 0.5 : 1,
            boxShadow: "0 4px 12px rgba(99,102,241,0.3)",
          }}
        >
          {isBuilding ? (
            <>
              <span style={{ width: 14, height: 14, border: "2px solid white", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite", display: "inline-block" }} />
              Building on Lyzr...
            </>
          ) : (
            <>
              <Play size={15} fill="white" /> Generate Agent
            </>
          )}
        </button>
      </div>
    </div>
  );
};
