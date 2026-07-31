"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import Editor, { OnMount } from "@monaco-editor/react";
import { Copy, RotateCcw, AlertTriangle, CheckCircle, X, Plus, FileCode, Wand2, Sparkles } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { InlineStepWizard } from "./InlineStepWizard";
import type { AgentProject } from "@/lib/wizard/types";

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
  onCreateProject: () => void;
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
  inlineWizardProject: AgentProject | null;
  onInlineWizardClose: () => void;
  onInlineWizardComplete: (code: string) => void;
}

export const EditorGroup: React.FC<EditorGroupProps> = ({
  tabs,
  activeTabId,
  onTabChange,
  onTabClose,
  onTabSave,
  onAddTab,
  onCreateProject,
  onResetTab,
  onGenerateAgent,
  buildStatus,
  validationError,
  apiKey,
  apiKeys,
  editorFontSize,
  editorFontFamily,
  editorFontLigatures,
  inlineWizardProject,
  onInlineWizardClose,
  onInlineWizardComplete,
}) => {
  const { theme } = useTheme();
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
    if (inlineWizardProject) {
      return (
        <div className="flex flex-col h-full overflow-auto" style={{ background: "var(--bg-primary)" }}>
          <InlineStepWizard
            project={inlineWizardProject}
            onClose={onInlineWizardClose}
            onCodeGenerated={onInlineWizardComplete}
            apiKeys={apiKeys}
          />
        </div>
      );
    }
    return (
      <div className="editor-splash flex items-center justify-center h-full">
        <div className="flex flex-col items-center text-center max-w-sm px-8">
          <div className="w-16 h-16 rounded-xl bg-[var(--splash-accent)]/20 flex items-center justify-center mb-6 shadow-sm">
            <Sparkles size={28} style={{ color: "var(--splash-accent)" }} />
          </div>
          <h2 className="text-xl font-semibold mb-2 splash-heading">
            Build Your First Agent
          </h2>
          <p className="text-sm mb-8 splash-body">
            Create an AI agent powered by Lyzr ADK. Configure all steps, then deploy.
          </p>
          <button
            onClick={onCreateProject}
            className="btn-primary px-6 py-3 text-sm gap-2"
            style={{ borderRadius: "var(--radius-md)" }}
          >
            <Sparkles size={16} />
            Create New Project
          </button>
          <p className="mt-6 text-xs splash-muted">
            or create a new agent project to get started
          </p>
        </div>
      </div>
    );
  }

  if (!activeTab) {
    if (inlineWizardProject) {
      return (
        <div className="flex flex-col h-full overflow-auto" style={{ background: "var(--bg-primary)" }}>
          <InlineStepWizard
            project={inlineWizardProject}
            onClose={onInlineWizardClose}
            onCodeGenerated={onInlineWizardComplete}
            apiKeys={apiKeys}
          />
        </div>
      );
    }
    return (
      <div className="editor-splash flex items-center justify-center h-full">
        <div className="flex flex-col items-center text-center max-w-sm px-8">
          <div className="w-16 h-16 rounded-xl bg-[var(--splash-accent)]/20 flex items-center justify-center mb-6 shadow-sm">
            <Sparkles size={28} style={{ color: "var(--splash-accent)" }} />
          </div>
          <h2 className="text-xl font-semibold mb-2 splash-heading">
            Build Your First Agent
          </h2>
          <p className="text-sm mb-8 splash-body">
            Create an AI agent powered by Lyzr ADK. Configure all steps, then deploy.
          </p>
          <button
            onClick={onCreateProject}
            className="btn-primary px-6 py-3 text-sm gap-2"
            style={{ borderRadius: "var(--radius-md)" }}
          >
            <Sparkles size={16} />
            Create New Project
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full" style={{ background: "var(--bg-editor)", borderRadius: "var(--radius-md)", overflow: "hidden", border: "1px solid var(--border-default)" }}>
      <div
        className="flex items-center px-2"
        style={{ height: "var(--editor-tab-height)", background: "var(--bg-tertiary)", borderBottom: "1px solid var(--border-default)" }}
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
        style={{ background: "var(--bg-tertiary)", borderBottom: "1px solid var(--border-default)" }}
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
            <Copy size={16} />
          </button>
          <button onClick={handleReset} className="btn-ghost btn-icon-sm" title="Reset to Template">
            <RotateCcw size={16} />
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
              <span className="text-xs" style={{ color: "var(--text-muted)" }}>Loading editor...</span>
            </div>
          </div>
        )}
        <Editor
          height="100%"
          defaultLanguage={activeTab.language}
          language={activeTab.language}
          theme={theme === "dark" ? "vs-dark" : "vs"}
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
