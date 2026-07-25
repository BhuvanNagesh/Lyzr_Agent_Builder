"use client";

import React from "react";
import { Bot, Activity, Rocket, CheckCircle2, Cpu, Wrench, Layers } from "lucide-react";
import { AgentConfig } from "./VisualBuilder";

interface AgentActionPanelProps {
  builtAgent: {
    agentId: string; agentName: string; role: string; status: string; config: AgentConfig;
  } | null;
  onOpenDeployModal: () => void;
  onDeleteAgent?: () => void;
}

export const AgentActionPanel: React.FC<AgentActionPanelProps> = ({ builtAgent, onOpenDeployModal, onDeleteAgent }) => {
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", borderRadius: 16, border: "1px solid #e2e8f0", background: "white", boxShadow: "0 8px 24px -18px rgba(15,23,42,0.12)", overflow: "hidden" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid #e2e8f0", background: "linear-gradient(to right, #f5f3ff, white, #f8fafc)", padding: "12px 16px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ position: "relative", width: 32, height: 32, borderRadius: "50%", background: "#eef2ff", border: "1px solid #c7d2fe", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Bot size={15} color="#6366f1" />
            {builtAgent && <span style={{ position: "absolute", bottom: -2, right: -2, width: 10, height: 10, borderRadius: "50%", background: "#22c55e", border: "2px solid white" }} />}
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: 12, fontWeight: 700, color: "#1e293b" }}>
              {builtAgent ? builtAgent.agentName : "Agent Action & Post-Build Dashboard"}
            </h3>
            <p style={{ margin: 0, fontSize: 10, color: "#64748b" }}>
              {builtAgent ? `Agent ID: ${builtAgent.agentId}` : "Generate an agent to unlock Evaluate & Deploy"}
            </p>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {builtAgent && onDeleteAgent && (
            <button
              onClick={onDeleteAgent}
              title="Delete Active Agent"
              style={{ borderRadius: 8, border: "1px solid #fecdd3", background: "#fff1f2", color: "#e11d48", padding: "4px 8px", fontSize: 11, fontWeight: 700, cursor: "pointer" }}
            >
              Delete Agent
            </button>
          )}
          <span className="status-badge" data-ready={builtAgent ? "true" : "false"}>
            {builtAgent ? "Ready" : "Idle"}
          </span>
        </div>
      </div>

      {/* Body */}
      <div style={{ flex: 1, padding: 20, display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 16, background: "rgba(248,250,252,0.4)", overflow: "auto" }}>
        {!builtAgent ? (
          <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: 24, border: "2px dashed #e2e8f0", borderRadius: 16, background: "rgba(255,255,255,0.6)" }}>
            <div style={{ width: 40, height: 40, borderRadius: "50%", background: "#eef2ff", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 12 }}>
              <Cpu size={20} color="#6366f1" />
            </div>
            <h4 style={{ margin: "0 0 8px", fontSize: 14, fontWeight: 700, color: "#1e293b" }}>No Active Agent Built Yet</h4>
            <p style={{ margin: 0, fontSize: 12, color: "#64748b", maxWidth: 320, lineHeight: 1.6 }}>
              Complete steps 1 & 2 to configure your agent, then click <strong>Generate Agent</strong> to build it on Lyzr Platform.
            </p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {/* Success Banner */}
            <div style={{ borderRadius: 12, border: "1px solid #bbf7d0", background: "rgba(240,253,244,0.6)", padding: "12px 14px", display: "flex", alignItems: "center", gap: 10 }}>
              <CheckCircle2 size={18} color="#16a34a" style={{ flexShrink: 0 }} />
              <div>
                <h4 style={{ margin: 0, fontSize: 12, fontWeight: 700, color: "#14532d" }}>{builtAgent.agentName} Created Successfully</h4>
                <p style={{ margin: 0, fontSize: 11, color: "#166534" }}>AST validated & registered on Lyzr Platform. Ready for evaluation or deployment.</p>
              </div>
            </div>

            {/* Spec Cards */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <div style={{ borderRadius: 12, border: "1px solid #e2e8f0", background: "white", padding: 12 }}>
                <span style={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "#94a3b8", display: "flex", alignItems: "center", gap: 4 }}>
                  <Cpu size={10} color="#6366f1" /> LLM Model
                </span>
                <p style={{ margin: "4px 0 0", fontSize: 13, fontWeight: 700, color: "#1e293b" }}>
                  {builtAgent.config.provider.toUpperCase()} / {builtAgent.config.modelName}
                </p>
                <p style={{ margin: "2px 0 0", fontSize: 10, color: "#64748b" }}>Temp: {builtAgent.config.temperature}</p>
              </div>

              <div style={{ borderRadius: 12, border: "1px solid #e2e8f0", background: "white", padding: 12 }}>
                <span style={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "#94a3b8", display: "flex", alignItems: "center", gap: 4 }}>
                  <Layers size={10} color="#6366f1" /> Architecture
                </span>
                <p style={{ margin: "4px 0 0", fontSize: 12, fontWeight: 700, color: "#1e293b", textTransform: "capitalize" }}>
                  {builtAgent.config.agentTypes.join(", ").replace(/_/g, " ")}
                </p>
                <p style={{ margin: "2px 0 0", fontSize: 10, color: "#64748b" }}>Memory: {builtAgent.config.memoryEnabled ? "On" : "Off"}</p>
              </div>
            </div>

            {/* Role */}
            <div style={{ borderRadius: 12, border: "1px solid #e2e8f0", background: "white", padding: 12 }}>
              <span style={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "#94a3b8", display: "block", marginBottom: 4 }}>Persona & Role</span>
              <p style={{ margin: 0, fontSize: 12, color: "#475569", fontStyle: "italic" }}>"{builtAgent.config.role}"</p>
            </div>

            {/* Tools */}
            {builtAgent.config.tools.length > 0 && (
              <div style={{ borderRadius: 12, border: "1px solid #e2e8f0", background: "white", padding: 12 }}>
                <span style={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "#94a3b8", display: "flex", alignItems: "center", gap: 4, marginBottom: 8 }}>
                  <Wrench size={10} color="#d97706" /> Enabled Tools
                </span>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {builtAgent.config.tools.map(t => (
                    <span key={t} style={{ borderRadius: 6, background: "#f1f5f9", border: "1px solid #e2e8f0", padding: "2px 8px", fontSize: 10, fontWeight: 600, color: "#475569" }}>{t}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 10, paddingTop: 12, borderTop: "1px solid #f1f5f9" }}>
          <button
            onClick={onOpenDeployModal}
            disabled={!builtAgent}
            style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, borderRadius: 12, border: "none", background: "linear-gradient(to right, #6366f1, #4338ca)", padding: "12px", fontSize: 12, fontWeight: 700, color: "white", cursor: builtAgent ? "pointer" : "not-allowed", opacity: builtAgent ? 1 : 0.4, boxShadow: "0 4px 12px rgba(99,102,241,0.3)" }}
          >
            <Rocket size={15} /> Deploy Agent
          </button>
        </div>
      </div>
    </div>
  );
};
