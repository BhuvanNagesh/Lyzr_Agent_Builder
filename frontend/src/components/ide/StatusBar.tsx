"use client";

import React from "react";
import { Bot, Cpu, Wifi, WifiOff, Server, Zap, Key, Rocket, AlertCircle, CheckCircle, Clock, GitBranch, Bell, ChevronRight } from "lucide-react";

interface StatusBarProps {
  activeTabId: string | null;
  tabs: any[];
  builtAgent: any;
  lyzrConnected: boolean;
  buildStatus: "idle" | "building" | "success" | "error";
  onDeployAgent: () => void;
  onOpenApiKeys: () => void;
  cursorPosition: { line: number; column: number } | null;
}

function StatusDivider() {
  return <div className="w-px h-3.5 mx-1" style={{ background: "var(--border-subtle)" }} />;
}

function StatusItem({ icon, label, clickable, onClick, style: extraStyle }: { icon: React.ReactNode; label: string; clickable?: boolean; onClick?: () => void; style?: React.CSSProperties }) {
  return (
    <button
      onClick={onClick}
      disabled={!clickable}
      className="status-item"
      style={{
        display: "flex",
        alignItems: "center",
        gap: 5,
        padding: "0 8px",
        height: "100%",
        border: "none",
        background: "transparent",
        cursor: clickable ? "pointer" : "default",
        color: "var(--text-muted)",
        fontSize: 11,
        fontWeight: 500,
        whiteSpace: "nowrap",
        ...extraStyle,
      }}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

export const StatusBar: React.FC<StatusBarProps> = ({
  activeTabId,
  tabs,
  builtAgent,
  lyzrConnected,
  buildStatus,
  onDeployAgent,
  onOpenApiKeys,
  cursorPosition,
}) => {
  const activeTab = tabs.find(t => t.id === activeTabId);

  return (
    <div
      style={{
        height: "var(--status-bar-height)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 10px",
        background: "var(--bg-surface)",
        borderTop: "1px solid var(--border-subtle)",
        userSelect: "none",
      }}
    >
      <div className="flex items-center" style={{ height: "100%", gap: 0 }}>
        <StatusItem icon={builtAgent ? <Bot size={11} style={{ color: "var(--success-text)" }} /> : <Bot size={11} />} label={builtAgent ? builtAgent.agentName : "No Agent"} />
        <StatusDivider />
        <StatusItem icon={<Cpu size={11} />} label={activeTab?.language?.toUpperCase() || "PYTHON"} clickable onClick={() => {}} />
        <StatusDivider />
        <StatusItem
          icon={lyzrConnected ? <Wifi size={11} style={{ color: "var(--success-text)" }} /> : <WifiOff size={11} style={{ color: "var(--warning-text)" }} />}
          label={lyzrConnected ? "Lyzr Connected" : "Lyzr Simulation"}
          clickable
          onClick={onOpenApiKeys}
        />
        <StatusDivider />
        <StatusItem
          icon={buildStatus === "building" ? (
            <div className="w-2.5 h-2.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
          ) : buildStatus === "success" ? (
            <CheckCircle size={11} style={{ color: "var(--success-text)" }} />
          ) : buildStatus === "error" ? (
            <AlertCircle size={11} style={{ color: "var(--error-text)" }} />
          ) : (
            <Clock size={11} />
          )}
          label={buildStatus.charAt(0).toUpperCase() + buildStatus.slice(1)}
        />
      </div>

      <div className="flex items-center" style={{ height: "100%", gap: 0 }}>
        {builtAgent && (
          <>
            <button
              onClick={onDeployAgent}
              disabled={buildStatus !== "success"}
              className="status-item"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 5,
                padding: "0 8px",
                height: "100%",
                border: "none",
                cursor: buildStatus === "success" ? "pointer" : "default",
                background: buildStatus === "success" ? "var(--brand)" : "transparent",
                color: buildStatus === "success" ? "#fff" : "var(--text-muted)",
                fontSize: 11,
                fontWeight: 500,
                whiteSpace: "nowrap",
                borderRadius: 0,
              }}
            >
              <Rocket size={10} /> Deploy
            </button>
            <StatusDivider />
          </>
        )}
        <StatusItem icon={<Key size={11} />} label="API Keys" clickable onClick={onOpenApiKeys} />
        <StatusDivider />
        <StatusItem icon={<Bell size={11} />} label="Notifications" clickable onClick={() => {}} />
        {cursorPosition && (
          <>
            <StatusDivider />
            <StatusItem icon={<GitBranch size={11} />} label={`Ln ${cursorPosition.line}, Col ${cursorPosition.column}`} />
          </>
        )}
      </div>
    </div>
  );
};
