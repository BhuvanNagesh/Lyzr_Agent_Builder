"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { ActivityBar } from "./ActivityBar";
import { Sidebar } from "./Sidebar";
import { EditorGroup } from "./EditorGroup";
import { Panel } from "./Panel";
import { StatusBar } from "./StatusBar";
import { TitleBar } from "./TitleBar";
import { CommandPalette } from "./CommandPalette";
import { Splitter } from "./Splitter";
import { EditorTab } from "./EditorGroup";
import { SandboxChatPanel } from "@/components/SandboxChatPanel";

interface IDELayoutProps {
  activeSidebarView: "explorer" | "settings";
  setActiveSidebarView: (view: "explorer" | "settings") => void;
  activePanelView: string;
  setActivePanelView: (view: string) => void;
  sidebarWidth: number;
  setSidebarWidth: (width: number) => void;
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
}

export const IDELayout: React.FC<IDELayoutProps> = ({
  activeSidebarView,
  setActiveSidebarView,
  activePanelView,
  setActivePanelView,
  sidebarWidth,
  setSidebarWidth,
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

  const activityItems: { id: "explorer" | "settings"; icon: string; tooltip: string; badge?: string }[] = [
    { id: "explorer", icon: "📁", tooltip: "Explorer (Ctrl+Shift+E)", badge: builtAgent ? "1" : undefined },
    { id: "settings", icon: "⚙️", tooltip: "Settings (Ctrl+,)" },
  ];

  const panelTabs = [
    {
      id: "output", label: "Output", icon: "📤",
      component: (
        <div className="p-4 h-full overflow-auto font-mono text-xs" style={{ background: "var(--bg-panel)", color: "var(--text-primary)" }}>
          {buildStatus === "idle" && <div className="text-[var(--text-muted)]">Ready. Build an agent to see output.</div>}
          {buildStatus === "building" && (
            <div className="text-[var(--warning-text)]">
              <div className="animate-pulse">Building agent...</div>
            </div>
          )}
          {buildStatus === "success" && (
            <div className="space-y-2">
              <div className="text-[var(--success-text)]">✓ Build completed successfully</div>
              {builtAgent && (
                <div className="border-t border-[var(--border-primary)] pt-2 mt-2">
                  <div>Agent: {builtAgent.agentName}</div>
                  <div>ID: {builtAgent.agentId}</div>
                  <div>Status: {builtAgent.status}</div>
                </div>
              )}
            </div>
          )}
          {buildStatus === "error" && (
            <div className="text-[var(--error-text)]">
              <div>✕ Build failed</div>
              {validationError && <div className="mt-2 whitespace-pre-wrap">{validationError}</div>}
            </div>
          )}
        </div>
      )
    },
    {
      id: "problems", label: "Problems", icon: "⚠️",
      component: (
        <div className="p-4 h-full overflow-auto font-mono text-xs" style={{ background: "var(--bg-panel)", color: "var(--text-primary)" }}>
          {validationError ? (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[var(--error-text)]">
                <span className="w-2 h-2 rounded-full bg-[var(--error)]" />
                <span className="font-medium">1 problem found</span>
              </div>
              <div className="p-2 rounded border border-[var(--error-border)] bg-[var(--error-bg)]">
                <div className="flex items-start gap-2">
                  <span className="text-[var(--error)] mt-0.5">✕</span>
                  <div>
                    <div className="text-[var(--error-text)] font-medium">Validation Error</div>
                    <div className="text-[var(--text-muted)]">{validationError}</div>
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
    { id: "sandbox-chat", label: "Sandbox Chat", icon: "💬", badge: builtAgent ? "●" : undefined, component: <SandboxChatPanel builtAgent={builtAgent} apiKey={apiKeys.find(k => k.id === "lyzr")?.keyValue || ""} onOpenDeployModal={onOpenDeployModal} /> },
  ];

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
        />

        {showSidebar && (
          <>
            <div style={{ width: 1, minWidth: 1, background: "var(--border-subtle)", margin: "8px 0" }} />
            <Sidebar
              activeView={activeSidebarView}
              width={sidebarWidth}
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
            />
            <Splitter
              direction="vertical"
              size={4}
              onDrag={setSidebarWidth}
            />
          </>
        )}

        <div className="flex-1 flex flex-col min-w-0 overflow-hidden" style={{ minWidth: 0 }}>
          <EditorGroup
            tabs={editorTabs}
            activeTabId={activeTabId}
            onTabChange={setActiveTabId}
            onTabClose={closeTab}
            onTabSave={updateTab}
            onAddTab={addTab}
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
          />

          {showPanel && (
            <Panel
              tabs={panelTabs}
              activeTabId={activePanelView}
              onTabChange={setActivePanelView}
              height={panelHeight}
              onHeightChange={setPanelHeight}
              minimized={false}
              onMinimizeToggle={() => setShowPanel(false)}
            />
          )}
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
