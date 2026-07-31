"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { ActivityBar } from "./ActivityBar";
import { Sidebar } from "./Sidebar";
import { EditorGroup } from "./EditorGroup";
import { Panel } from "./Panel";
import { StatusBar } from "./StatusBar";
import { TitleBar } from "./TitleBar";
import { CommandPalette } from "./CommandPalette";
import { EditorTab } from "./EditorGroup";
import { SandboxChatPanel } from "@/components/SandboxChatPanel";
import { TerminalPanel, LogEntry } from "@/components/TerminalPanel";
import { Folder as FolderIcon, Settings as SettingsIcon, Terminal as TerminalIcon, CheckCircle as CheckCircleIcon, AlertCircle as AlertCircleIcon, MessageSquare as MessageSquareIcon } from "lucide-react";

interface IDELayoutProps {
  activeSidebarView: "explorer" | "settings";
  setActiveSidebarView: (view: "explorer" | "settings") => void;
  activePanelView: string;
  setActivePanelView: (view: string) => void;
  panelHeight: number;
  setPanelHeight: (height: number) => void;
  showSidebar: boolean;
  setShowSidebar: (show: boolean) => void;
  showPanel: boolean;
  setShowPanel: (show: boolean) => void;
  editorTabs: EditorTab[];
  activeTabId: string | null;
  setActiveTabId: (id: string | null) => void;
  addTab: () => void;
  onCreateProject: () => void;
  closeTab: (id: string, e?: React.MouseEvent) => void;
  updateTab: (id: string, updates: Partial<EditorTab>) => void;
  resetTab: (id: string) => void;
  builtAgent: any;
  apiKeys: any[];
  onGenerateAgent: (code?: string) => void;
  onDeployAgent: () => void;
  onOpenApiKeys: () => void;
  onOpenSettings: () => void;
  onNewAgent: () => void;
  onOpenDeployModal: () => void;
  onChangeKeys: (keys: any[]) => void;
  onOpenWizard: () => void;
  lyzrConnected: boolean;
  buildStatus: "idle" | "building" | "success" | "error";
  validationError: string | null;
  commandPaletteOpen: boolean;
  setCommandPaletteOpen: (open: boolean) => void;
  editorFontSize: number;
  editorFontFamily: string;
  editorFontLigatures: boolean;
  registry: any[];
  onDeleteAgent: (agentId: string) => void;
  onClearHistory: () => void;
  terminalLogs: LogEntry[];
  onClearTerminal: () => void;
  inlineWizardProject: any;
  onInlineWizardClose: () => void;
  onInlineWizardComplete: (code: string) => void;
}

const SIDEBAR_WIDTH = 620;

export const IDELayout: React.FC<IDELayoutProps> = ({
  activeSidebarView,
  setActiveSidebarView,
  activePanelView,
  setActivePanelView,
  panelHeight,
  setPanelHeight,
  showSidebar,
  setShowSidebar,
  showPanel,
  setShowPanel,
  editorTabs,
  activeTabId,
  setActiveTabId,
  addTab,
  onCreateProject,
  closeTab,
  updateTab,
  resetTab,
  builtAgent,
  apiKeys,
  onGenerateAgent,
  onDeployAgent,
  onOpenApiKeys,
  onOpenSettings,
  onNewAgent,
  onOpenWizard,
  onOpenDeployModal,
  onChangeKeys,
  lyzrConnected,
  buildStatus,
  validationError,
  commandPaletteOpen,
  setCommandPaletteOpen,
  editorFontSize,
  editorFontFamily,
  editorFontLigatures,
  registry,
  onDeleteAgent,
  onClearHistory,
  terminalLogs,
  onClearTerminal,
  inlineWizardProject,
  onInlineWizardClose,
  onInlineWizardComplete,
}) => {
  const layoutRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key === "P") {
        e.preventDefault();
        setCommandPaletteOpen(true);
      }
      if ((e.metaKey || e.ctrlKey) && e.key === "b") {
        e.preventDefault();
        setShowSidebar(!showSidebar);
      }
      if ((e.metaKey || e.ctrlKey) && e.key === "j") {
        e.preventDefault();
        setShowPanel(!showPanel);
      }
      if (e.key === "Escape") {
        setCommandPaletteOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showSidebar, showPanel, setCommandPaletteOpen, setShowSidebar, setShowPanel]);

  const activityItems = useMemo<{ id: "explorer" | "settings"; icon: React.ReactNode; tooltip: string; badge?: string }[]>(() => [
    { id: "explorer", icon: <FolderIcon size={18} />, tooltip: "Explorer (Ctrl+Shift+E)", badge: builtAgent ? "1" : undefined },
    { id: "settings", icon: <SettingsIcon size={18} />, tooltip: "Settings (Ctrl+,)" },
  ], [builtAgent]);

  const panelTabs = useMemo(() => [
    { id: "terminal", label: "Terminal", icon: <TerminalIcon size={13} />, component: <TerminalPanel logs={terminalLogs} onClear={onClearTerminal} /> },
    {
      id: "output", label: "Output", icon: <TerminalIcon size={13} />,
      component: (
        <div className="p-4 h-full overflow-auto font-mono text-xs" style={{ background: "var(--bg-panel)", color: "var(--text-primary)" }}>
          {buildStatus === "idle" && <div className="text-[var(--text-muted)]">Ready. Build an agent to see output.</div>}
          {buildStatus === "building" && (
            <div className="text-[var(--warning-text)]">
              <div className="animate-pulse">Building agent...</div>
            </div>
          )}
          {buildStatus === "success" && (
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-[var(--success-text)] font-medium">
                <CheckCircleIcon size={13} /> Build completed successfully
              </div>
              {builtAgent && (
                <div className="border-t border-[var(--border-subtle)] pt-2 mt-2 text-[var(--text-secondary)]">
                  <div>Agent: {builtAgent.agentName}</div>
                  <div>ID: {builtAgent.agentId}</div>
                  <div>Status: {builtAgent.status}</div>
                </div>
              )}
            </div>
          )}
          {buildStatus === "error" && (
            <div className="text-[var(--error-text)]">
              <div className="flex items-center gap-1.5 font-medium">
                <AlertCircleIcon size={13} /> Build failed
              </div>
              {validationError && <div className="mt-2 whitespace-pre-wrap text-[var(--error-text)] opacity-80">{validationError}</div>}
            </div>
          )}
        </div>
      )
    },
    {
      id: "problems", label: "Problems", icon: <AlertCircleIcon size={13} />,
      component: (
        <div className="p-4 h-full overflow-auto font-mono text-xs" style={{ background: "var(--bg-panel)", color: "var(--text-primary)" }}>
          {validationError ? (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[var(--error-text)]">
                <span className="w-2 h-2 rounded-full bg-[var(--error)]" />
                <span className="font-medium">1 problem found</span>
              </div>
              <div className="p-2.5 rounded border border-[var(--error-border)] bg-[var(--error-bg)]">
                <div className="flex items-start gap-2">
                  <AlertCircleIcon size={13} className="text-[var(--error)] mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="text-[var(--error-text)] font-medium">Validation Error</div>
                    <div className="text-[var(--text-muted)] mt-0.5">{validationError}</div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-[var(--text-muted)]">No problems detected.</div>
          )}
        </div>
      )
    },
    { id: "sandbox-chat", label: "Sandbox Chat", icon: <MessageSquareIcon size={13} />, badge: builtAgent ? "active" : undefined, component: <SandboxChatPanel builtAgent={builtAgent} apiKey={apiKeys.find(k => k.id === "lyzr")?.keyValue || ""} onOpenDeployModal={onOpenDeployModal} /> },
  ], [builtAgent, terminalLogs, onClearTerminal, buildStatus, validationError, apiKeys, onOpenDeployModal]);

  return (
    <div
      ref={layoutRef}
      className="flex flex-col h-full w-full"
      style={{ background: "var(--bg-primary)", color: "var(--text-primary)", fontFamily: "var(--font-sans)", height: "100vh", width: "100vw" }}
    >
      <TitleBar />

      <div className="flex flex-1 overflow-hidden" style={{ gap: 0 }}>
        <ActivityBar
          items={activityItems}
          activeView={activeSidebarView}
          onViewChange={setActiveSidebarView}
          showSidebar={showSidebar}
          onToggleSidebar={() => setShowSidebar(!showSidebar)}
        />

        <div
          className="flex-shrink-0 flex"
          style={{
            width: showSidebar ? SIDEBAR_WIDTH : 0,
            overflow: "hidden",
            position: "relative",
            transition: "width 0.2s ease",
            minWidth: 0,
          }}
        >
          <div style={{ width: 1, minWidth: 1, background: "var(--border-subtle)", margin: "8px 0", flexShrink: 0 }} />
          <div
            className="flex-1 flex"
            style={{
              minWidth: SIDEBAR_WIDTH - 1,
              width: SIDEBAR_WIDTH - 1,
              opacity: showSidebar ? 1 : 0,
              transition: "opacity 0.15s ease",
            }}
          >
            <Sidebar
              activeView={activeSidebarView}
              builtAgent={builtAgent}
              apiKeys={apiKeys}
              onGenerateAgent={onGenerateAgent}
              onDeployAgent={onDeployAgent}
              onOpenApiKeys={onOpenApiKeys}
              onNewAgent={onNewAgent}
              onAddTab={addTab}
              onChangeKeys={onChangeKeys}
              lyzrConnected={lyzrConnected}
              buildStatus={buildStatus}
              registry={registry}
              onDeleteAgent={onDeleteAgent}
              onClearHistory={onClearHistory}
              onOpenWizard={onOpenWizard}
            />
          </div>
        </div>

        <div className="flex-1 flex flex-col min-w-0 overflow-hidden" style={{ minWidth: 0 }}>
          <EditorGroup
            tabs={editorTabs}
            activeTabId={activeTabId}
            onTabChange={setActiveTabId}
            onTabClose={closeTab}
            onTabSave={updateTab}
            onAddTab={addTab}
            onCreateProject={onCreateProject}
            onResetTab={resetTab}
            builtAgent={builtAgent}
            apiKeys={apiKeys}
            apiKey={apiKeys.find(k => k.id === "lyzr")?.keyValue || ""}
            onGenerateAgent={onGenerateAgent}
            validationError={validationError}
            buildStatus={buildStatus}
            editorFontSize={editorFontSize}
            editorFontFamily={editorFontFamily}
            editorFontLigatures={editorFontLigatures}
            inlineWizardProject={inlineWizardProject}
            onInlineWizardClose={onInlineWizardClose}
            onInlineWizardComplete={onInlineWizardComplete}
          />

          <Panel
            tabs={panelTabs}
            activeTabId={activePanelView}
            onTabChange={setActivePanelView}
            height={panelHeight}
            onHeightChange={setPanelHeight}
            minimized={!showPanel}
            onMinimizeToggle={() => setShowPanel(!showPanel)}
          />
        </div>
      </div>

      <StatusBar
        activeTabId={activeTabId}
        tabs={editorTabs}
        builtAgent={builtAgent}
        lyzrConnected={lyzrConnected}
        buildStatus={buildStatus}
        onDeployAgent={onDeployAgent}
        onOpenApiKeys={onOpenApiKeys}
        cursorPosition={null}
      />

      {commandPaletteOpen && (
        <CommandPalette
          isOpen={commandPaletteOpen}
          onClose={() => setCommandPaletteOpen(false)}
          onNewAgent={onNewAgent}
          onOpenApiKeys={onOpenApiKeys}
          onOpenSettings={onOpenSettings}
          onGenerateAgent={onGenerateAgent}
          onDeployAgent={onDeployAgent}
          builtAgent={builtAgent}
          apiKeys={apiKeys}
        />
      )}
    </div>
  );
};
