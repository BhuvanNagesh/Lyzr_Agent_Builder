"use client";

import React from "react";
import { Bot, Activity, Rocket, CheckCircle2, Cpu, Wrench, Layers } from "lucide-react";

interface AgentConfig {
  agentName: string;
  agentTypes: string[];
  role: string;
  goal: string;
  instructions: string;
  outputFormat: string;
  confidenceThreshold: number;
  provider: string;
  modelName: string;
  temperature: number;
  memoryEnabled: boolean;
  shortTermMemory: boolean;
  longTermMemory: boolean;
  tools: string[];
  guardrails: string[];
}

interface AgentActionPanelProps {
  builtAgent: {
    agentId: string; agentName: string; role: string; status: string; config: AgentConfig;
  } | null;
  onOpenDeployModal: () => void;
  onDeleteAgent?: () => void;
}

export const AgentActionPanel: React.FC<AgentActionPanelProps> = ({ builtAgent, onOpenDeployModal, onDeleteAgent }) => {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        borderRadius: "var(--radius-lg)",
        border: "1px solid var(--border-subtle)",
        background: "var(--bg-surface)",
        boxShadow: "var(--shadow-md)",
        overflow: "hidden",
      }}
    >
      <div
        className="flex items-center justify-between px-4 py-3"
        style={{
          borderBottom: "1px solid var(--border-subtle)",
          background: "var(--bg-surface)",
        }}
      >
        <div className="flex items-center gap-2.5">
          <div
            className="relative flex items-center justify-center"
            style={{ width: 32, height: 32, borderRadius: "var(--radius-md)", background: "var(--accent-light)" }}
          >
            <Bot size={15} style={{ color: "var(--brand)" }} />
            {builtAgent && (
              <span
                style={{
                  position: "absolute",
                  bottom: -1,
                  right: -1,
                  width: 10,
                  height: 10,
                  borderRadius: "50%",
                  background: "var(--success-text)",
                  border: "2px solid var(--bg-surface)",
                }}
              />
            )}
          </div>
          <div>
            <h3 className="text-xs font-semibold m-0" style={{ color: "var(--text-primary)" }}>
              {builtAgent ? builtAgent.agentName : "Agent Dashboard"}
            </h3>
            <p className="text-[10px] m-0 mt-0.5" style={{ color: "var(--text-muted)" }}>
              {builtAgent ? `ID: ${builtAgent.agentId}` : "Build an agent to unlock actions"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {builtAgent && onDeleteAgent && (
            <button
              onClick={onDeleteAgent}
              className="btn-ghost text-[10px] px-2 py-1"
              style={{ color: "var(--error-text)" }}
            >
              Delete
            </button>
          )}
          <span
            className="text-[10px] font-semibold px-2.5 py-1"
            style={{
              borderRadius: "var(--radius-full)",
              background: builtAgent ? "var(--success-bg)" : "var(--bg-tertiary)",
              color: builtAgent ? "var(--success-text)" : "var(--text-muted)",
            }}
          >
            {builtAgent ? "Ready" : "Idle"}
          </span>
        </div>
      </div>

      <div className="flex-1 p-4 flex flex-col gap-4 overflow-auto" style={{ background: "var(--bg-primary)" }}>
        {!builtAgent ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-6 gap-3" style={{ border: "2px dashed var(--border-subtle)", borderRadius: "var(--radius-md)", background: "var(--bg-surface)" }}>
            <div className="flex items-center justify-center" style={{ width: 44, height: 44, borderRadius: "var(--radius-lg)", background: "var(--accent-light)" }}>
              <Cpu size={20} style={{ color: "var(--brand)" }} />
            </div>
            <div>
              <h4 className="text-sm font-semibold m-0" style={{ color: "var(--text-primary)" }}>No Active Agent</h4>
              <p className="text-xs m-0 mt-1" style={{ color: "var(--text-muted)", maxWidth: 280, lineHeight: 1.6 }}>
                Configure your agent, then click <strong>Generate</strong> to build it on Lyzr Platform.
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-start gap-3 px-3 py-2.5" style={{ borderRadius: "var(--radius-md)", border: "1px solid var(--success-border)", background: "var(--success-bg)" }}>
              <CheckCircle2 size={16} style={{ color: "var(--success-text)", flexShrink: 0, marginTop: 1 }} />
              <div>
                <h4 className="text-xs font-semibold m-0" style={{ color: "var(--success-text)" }}>{builtAgent.agentName} Created Successfully</h4>
                <p className="text-[11px] m-0 mt-0.5" style={{ color: "var(--success-text)" }}>AST validated & registered on Lyzr Platform.</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <SpecCard icon={<Cpu size={12} style={{ color: "var(--brand)" }} />} label="LLM Model" value={`${builtAgent.config.provider.toUpperCase()} / ${builtAgent.config.modelName}`} sub={`Temp: ${builtAgent.config.temperature}`} />
              <SpecCard icon={<Layers size={12} style={{ color: "var(--brand)" }} />} label="Architecture" value={builtAgent.config.agentTypes.join(", ").replace(/_/g, " ")} sub={`Memory: ${builtAgent.config.memoryEnabled ? "On" : "Off"}`} />
            </div>

            <div className="px-3 py-2.5" style={{ borderRadius: "var(--radius-md)", border: "1px solid var(--border-subtle)", background: "var(--bg-surface)" }}>
              <span className="text-[9px] font-semibold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>Persona</span>
              <p className="text-xs m-0 mt-1 italic" style={{ color: "var(--text-secondary)" }}>"{builtAgent.config.role}"</p>
            </div>

            {builtAgent.config.tools.length > 0 && (
              <div className="px-3 py-2.5" style={{ borderRadius: "var(--radius-md)", border: "1px solid var(--border-subtle)", background: "var(--bg-surface)" }}>
                <span className="text-[9px] font-semibold uppercase tracking-widest flex items-center gap-1.5" style={{ color: "var(--text-muted)" }}>
                  <Wrench size={10} /> Enabled Tools
                </span>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {builtAgent.config.tools.map(t => (
                    <span key={t} className="text-[10px] font-semibold px-2 py-0.5" style={{ borderRadius: "var(--radius-sm)", background: "var(--bg-tertiary)", color: "var(--text-secondary)" }}>
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        <div className="pt-3" style={{ borderTop: "1px solid var(--border-subtle)" }}>
          <button
            onClick={onOpenDeployModal}
            disabled={!builtAgent}
            className="btn-primary w-full py-2.5 text-xs gap-2"
            style={{ borderRadius: "var(--radius-md)", opacity: builtAgent ? 1 : 0.4, cursor: builtAgent ? "pointer" : "not-allowed" }}
          >
            <Rocket size={13} /> Deploy Agent
          </button>
        </div>
      </div>
    </div>
  );
};

function SpecCard({ icon, label, value, sub }: { icon: React.ReactNode; label: string; value: string; sub: string }) {
  return (
    <div className="px-3 py-2.5 flex flex-col gap-1" style={{ borderRadius: "var(--radius-md)", border: "1px solid var(--border-subtle)", background: "var(--bg-surface)" }}>
      <span className="text-[9px] font-semibold uppercase tracking-widest flex items-center gap-1.5" style={{ color: "var(--text-muted)" }}>
        {icon} {label}
      </span>
      <span className="text-xs font-semibold truncate" style={{ color: "var(--text-primary)" }}>{value}</span>
      <span className="text-[10px]" style={{ color: "var(--text-muted)" }}>{sub}</span>
    </div>
  );
}
