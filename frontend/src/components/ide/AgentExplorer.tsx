"use client";

import React, { useState } from "react";
import { Plus, Play, Rocket, Trash2, Folder, Bot, Zap, Key, Settings, ShieldCheck, Wifi, Sparkles } from "lucide-react";

interface AgentExplorerProps {
  builtAgent: any;
  onGenerateAgent: (code?: string) => void;
  onDeployAgent: () => void;
  onOpenApiKeys: () => void;
  onAddTab: () => void;
  onOpenWizard: () => void;
  lyzrConnected: boolean;
  buildStatus: "idle" | "building" | "success" | "error";
  registry: any[];
  onDeleteAgent: (agentId: string) => void;
  onClearHistory: () => void;
}

export const AgentExplorer: React.FC<AgentExplorerProps> = ({
  builtAgent,
  onGenerateAgent,
  onDeployAgent,
  onOpenApiKeys,
  onAddTab,
  onOpenWizard,
  lyzrConnected,
  buildStatus,
  registry,
  onDeleteAgent,
  onClearHistory,
}) => {
  const statusColor = buildStatus === "success" ? "var(--success-text)" : buildStatus === "building" ? "var(--warning-text)" : buildStatus === "error" ? "var(--error-text)" : "var(--text-muted)";

  const handleLoadAgent = (agent: any) => {
    window.dispatchEvent(new CustomEvent("load-agent", { detail: agent }));
  };

  const handleDeleteAgent = (agentId: string) => {
    onDeleteAgent(agentId);
    if (builtAgent?.agentId === agentId) {
      window.dispatchEvent(new CustomEvent("clear-active-agent"));
    }
  };

  const handleClearAll = () => {
    if (confirm("Clear all agent history?")) {
      onClearHistory();
      window.dispatchEvent(new CustomEvent("clear-active-agent"));
    }
  };

  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);

  return (
    <div className="flex flex-col h-full overflow-auto" style={{ padding: "6px 8px", fontSize: "12px", gap: 10 }}>
      <div className="flex items-center justify-between px-1" style={{ minHeight: 28 }}>
        <span style={{ fontSize: "10px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.8px", color: "var(--text-muted)" }}>
          Agent Builder
        </span>
        <div className="flex items-center gap-0.5">
          <button onClick={onOpenWizard} className="btn-ghost btn-icon-sm" title="Open Agent Wizard" style={{ color: "var(--brand)" }}>
            <Sparkles size={16} />
          </button>
          <button onClick={() => onGenerateAgent()} className="btn-ghost btn-icon-sm" title="Build Agent">
            <Play size={16} />
          </button>
          <button onClick={onDeployAgent} disabled={!builtAgent || buildStatus === "building"} className="btn-ghost btn-icon-sm" title="Deploy">
            <Rocket size={16} />
          </button>
        </div>
      </div>

      <div
        className="flex flex-col gap-2 px-2 py-2.5"
        style={{ background: "var(--bg-tertiary)", borderRadius: "var(--radius-md)" }}
      >
        <span style={{ fontSize: "10px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.6px", color: "var(--text-muted)" }}>
          Current Agent
        </span>
        {builtAgent ? (
          <div
            style={{
              background: "var(--bg-surface)",
              borderRadius: "var(--radius-md)",
              border: "1px solid var(--border-default)",
              padding: 10,
            }}
          >
            <div className="flex items-start gap-2.5">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: "var(--accent-light)" }}>
                <Bot size={15} style={{ color: "var(--brand)" }} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold truncate" style={{ color: "var(--text-primary)" }}>{builtAgent.agentName}</span>
                  <span className="px-1.5 py-0.5 rounded text-[9px] font-bold capitalize" style={{ background: statusColor, color: "#fff" }}>
                    {buildStatus}
                  </span>
                </div>
                <div className="text-[10px] font-mono mt-0.5 truncate" style={{ color: "var(--text-muted)" }}>{builtAgent.agentId}</div>
              </div>
            </div>
            <button onClick={onDeployAgent} disabled={buildStatus === "building"} className="btn-primary text-[10px] px-2.5 py-1 w-full mt-2.5 gap-1.5" style={{ borderRadius: "var(--radius-sm)" }}>
              <Rocket size={10} /> Deploy Agent
            </button>
            <div className="mt-3 pt-2.5" style={{ borderTop: "1px solid var(--border-subtle)" }}>
              <ConfigTree builtAgent={builtAgent} lyzrConnected={lyzrConnected} />
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center py-4 px-3 text-center gap-2">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: "var(--bg-surface)" }}>
              <Bot size={15} style={{ color: "var(--text-muted)" }} />
            </div>
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>No active agent yet</span>
            <button onClick={onAddTab} className="btn-secondary text-[10px] px-3 py-1.5 gap-1.5" style={{ borderRadius: "var(--radius-sm)" }}>
              <Plus size={10} /> Create One
            </button>
          </div>
        )}
      </div>

      <div className="flex-1 px-2 min-h-0 overflow-auto">
        <div className="flex items-center justify-between mb-2" style={{ minHeight: 22 }}>
          <span style={{ fontSize: "10px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.6px", color: "var(--text-muted)" }}>
            Agent History
          </span>
          {registry.length > 0 && (
            <button onClick={handleClearAll} className="btn-ghost text-[10px] font-semibold px-2 py-0.5 gap-1" style={{ color: "var(--text-muted)", borderRadius: "var(--radius-sm)" }}>
              <Trash2 size={10} /> Clear All
            </button>
          )}
        </div>
        {registry.length === 0 ? (
          <div className="text-[11px] py-4 text-center" style={{ color: "var(--text-muted)" }}>No history yet</div>
        ) : (
          <div className="flex flex-col gap-1.5">
            {registry.slice().reverse().map((agent) => (
              <div
                key={agent.agentId}
                className="flex items-center gap-2.5 px-2.5 py-2 cursor-pointer transition-all duration-150"
                style={{
                  background: selectedAgentId === agent.agentId ? "var(--accent-light)" : "var(--bg-surface)",
                  borderRadius: "var(--radius-md)",
                  border: `1px solid ${selectedAgentId === agent.agentId ? "var(--accent)" : "var(--border-subtle)"}`,
                  boxShadow: selectedAgentId === agent.agentId ? "var(--shadow-sm)" : "none",
                }}
                onClick={() => { setSelectedAgentId(agent.agentId); handleLoadAgent(agent); }}
                onMouseEnter={e => {
                  if (selectedAgentId !== agent.agentId) {
                    e.currentTarget.style.borderColor = "var(--accent)";
                    e.currentTarget.style.boxShadow = "var(--shadow-sm)";
                    e.currentTarget.style.background = "var(--bg-hover)";
                  }
                }}
                onMouseLeave={e => {
                  if (selectedAgentId !== agent.agentId) {
                    e.currentTarget.style.borderColor = "var(--border-subtle)";
                    e.currentTarget.style.boxShadow = "none";
                    e.currentTarget.style.background = "var(--bg-surface)";
                  }
                }}
              >
                <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: selectedAgentId === agent.agentId ? "var(--brand-bg)" : "var(--bg-tertiary)" }}>
                  <Bot size={12} style={{ color: selectedAgentId === agent.agentId ? "var(--brand)" : "var(--text-muted)" }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[11px] font-semibold truncate" style={{ color: "var(--text-primary)" }}>{agent.agentName}</div>
                  <div className="text-[9px] font-mono truncate" style={{ color: "var(--text-muted)" }}>{agent.agentId}</div>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); handleDeleteAgent(agent.agentId); }}
                  className="btn-ghost btn-icon-sm flex-shrink-0"
                  style={{ color: "var(--text-muted)", opacity: 0.4 }}
                  title="Delete"
                  onMouseEnter={e => { e.currentTarget.style.opacity = "1"; e.currentTarget.style.color = "var(--error-text)"; }}
                  onMouseLeave={e => { e.currentTarget.style.opacity = "0.4"; e.currentTarget.style.color = "var(--text-muted)"; }}
                >
                  <Trash2 size={11} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

function ConfigTree({ builtAgent, lyzrConnected }: { builtAgent: any; lyzrConnected: boolean }) {
  if (!builtAgent) return <div className="px-2 py-2 text-xs" style={{ color: "var(--text-muted)" }}>No config available</div>;

  const config = builtAgent.config;
  return (
    <div className="flex flex-col gap-1">
      <TreeItem icon={<Folder size={11} />} label="LLM" value={`${config.provider?.toUpperCase()} / ${config.modelName}`} />
      <TreeItem icon={<Zap size={11} />} label="Temperature" value={config.temperature?.toString()} />
      <TreeItem icon={<Bot size={11} />} label="Architecture" value={config.agentTypes?.join(", ")} />
      <TreeItem icon={<Key size={11} />} label="Memory" value={config.memoryEnabled ? "Enabled" : "Disabled"} />
      <TreeItem icon={<Settings size={11} />} label="Tools" value={`${config.tools?.length || 0} tools`} />
      <TreeItem icon={<ShieldCheck size={11} />} label="Guardrails" value={`${config.guardrails?.length || 0} active`} />
      <TreeItem icon={<Wifi size={11} />} label="Connection" value={lyzrConnected ? "Live" : "Simulation"} />
    </div>
  );
}

function TreeItem({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2 py-0.5 text-[10px]">
      <span style={{ color: "var(--text-muted)", width: 14, textAlign: "center", flexShrink: 0 }}>{icon}</span>
      <span style={{ color: "var(--text-muted)", flex: 1, minWidth: 0 }}>{label}</span>
      <span className="font-mono truncate" style={{ color: "var(--text-secondary)", maxWidth: "60%" }}>{value}</span>
    </div>
  );
}