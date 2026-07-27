"use client";

import React from "react";
import { AgentExplorer } from "./AgentExplorer";
import { SettingsView } from "./SettingsView";

interface SidebarProps {
  activeView: "explorer" | "settings";
  width: number;
  builtAgent: any;
  apiKeys: any[];
  onGenerateAgent: (code?: string) => void;
  onDeployAgent: () => void;
  onOpenApiKeys: () => void;
  onNewAgent: () => void;
  onAddTab: () => void;
  onChangeKeys: (keys: any[]) => void;
  lyzrConnected: boolean;
  buildStatus: "idle" | "building" | "success" | "error";
  registry: any[];
  onDeleteAgent: (agentId: string) => void;
  onClearHistory: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  width,
  builtAgent,
  apiKeys,
  onGenerateAgent,
  onDeployAgent,
  onOpenApiKeys,
  onNewAgent,
  onAddTab,
  onChangeKeys,
  lyzrConnected,
  buildStatus,
  registry,
  onDeleteAgent,
  onClearHistory,
}) => {

  return (
    <div
      style={{
        width: `${width}px`,
        minWidth: "40px",
        display: "flex",
        flexDirection: "column",
        height: "100%",
        overflow: "hidden",
        flexShrink: 0,
        boxSizing: "border-box",
        padding: "8px 4px 8px 8px",
      }}
    >
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          background: "var(--bg-surface)",
          borderRadius: "var(--radius-lg)",
          boxShadow: "var(--shadow-md)",
          border: "1px solid var(--border-subtle)",
        }}
      >
        <div className="flex flex-col flex-1 overflow-auto" style={{ minHeight: 0, borderRadius: "var(--radius-lg)" }}>
          {activeView === "explorer" && (
            <AgentExplorer
              builtAgent={builtAgent}
              onGenerateAgent={onGenerateAgent}
              onDeployAgent={onDeployAgent}
              onOpenApiKeys={onOpenApiKeys}
              onAddTab={onAddTab}
              lyzrConnected={lyzrConnected}
              buildStatus={buildStatus}
              registry={registry}
              onDeleteAgent={onDeleteAgent}
              onClearHistory={onClearHistory}
            />
          )}
          {activeView === "settings" && <SettingsView apiKeys={apiKeys} onOpenApiKeys={onOpenApiKeys} onChangeKeys={onChangeKeys} />}
        </div>

        {activeView === "explorer" && builtAgent && (
          <div
            style={{
              padding: "8px 14px",
              borderTop: "1px solid var(--border-subtle)",
              fontSize: "11px",
              color: "var(--text-muted)",
            }}
          >
            <div className="flex items-center gap-2 text-xs">
              <span style={{ color: buildStatus === "success" ? "var(--success-text)" : buildStatus === "error" ? "var(--error-text)" : "var(--text-muted)" }}>●</span>
              <span className="capitalize">{buildStatus}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
