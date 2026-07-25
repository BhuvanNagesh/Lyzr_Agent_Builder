"use client";

import React, { useState } from "react";
import { Bot, Trash2, ArrowRight, ChevronDown, ChevronUp, Clock, CheckCircle, Tag, Layers } from "lucide-react";
import { AgentConfig } from "@/components/VisualBuilder";

export interface AgentRecord {
  agentId: string;
  agentName: string;
  role: string;
  status: string;
  provider: string;
  model: string;
  createdAt: string; // ISO string
  config: AgentConfig;
}

interface AgentRegistryProps {
  registry: AgentRecord[];
  activeAgentId: string | null;
  onLoadAgent: (record: AgentRecord) => void;
  onDeleteAgent: (agentId: string) => void;
  onClearAll: () => void;
}

function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

const PROVIDER_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  openai: { bg: "#f0fdf4", text: "#16a34a", border: "#bbf7d0" },
  gemini: { bg: "#eff6ff", text: "#2563eb", border: "#bfdbfe" },
  google: { bg: "#eff6ff", text: "#2563eb", border: "#bfdbfe" },
  anthropic: { bg: "#fdf4ff", text: "#9333ea", border: "#e9d5ff" },
  groq: { bg: "#fff7ed", text: "#ea580c", border: "#fed7aa" },
  default: { bg: "#f8fafc", text: "#64748b", border: "#e2e8f0" },
};

function ProviderBadge({ provider }: { provider: string }) {
  const key = provider.toLowerCase().split("/")[0];
  const style = PROVIDER_COLORS[key] || PROVIDER_COLORS.default;
  return (
    <span style={{ borderRadius: 9999, background: style.bg, border: `1px solid ${style.border}`, color: style.text, fontSize: 10, fontWeight: 700, padding: "2px 7px" }}>
      {provider.split("/").pop()}
    </span>
  );
}

export function AgentRegistry({ registry, activeAgentId, onLoadAgent, onDeleteAgent, onClearAll }: AgentRegistryProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  if (registry.length === 0) return null;

  return (
    <div style={{ borderRadius: 16, border: "1px solid #e2e8f0", background: "white", boxShadow: "0 1px 4px rgba(0,0,0,0.04)", overflow: "hidden" }}>
      {/* Header */}
      <div
        style={{ padding: "12px 18px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, background: "linear-gradient(to right, #fafafa, #f8fafc)", cursor: "pointer", userSelect: "none" }}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 28, height: 28, borderRadius: 8, background: "#eef2ff", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Layers size={15} color="#6366f1" />
          </div>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: "#1e293b" }}>Agent Registry</span>
              <span style={{ borderRadius: 9999, background: "#eef2ff", padding: "1px 8px", fontSize: 10, fontWeight: 700, color: "#6366f1", border: "1px solid #c7d2fe" }}>
                {registry.length} {registry.length === 1 ? "Agent" : "Agents"}
              </span>
            </div>
            <p style={{ margin: 0, fontSize: 11, color: "#64748b" }}>
              History of all agents created in this session. Click a card to reload & switch.
            </p>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {registry.length > 1 && (
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); onClearAll(); }}
              style={{ borderRadius: 8, background: "white", border: "1px solid #fecdd3", color: "#e11d48", fontSize: 11, fontWeight: 700, padding: "4px 10px", cursor: "pointer" }}
            >
              Clear All
            </button>
          )}
          {isExpanded ? <ChevronUp size={16} color="#94a3b8" /> : <ChevronDown size={16} color="#94a3b8" />}
        </div>
      </div>

      {/* Cards */}
      {isExpanded && (
        <div style={{ padding: "0 16px 16px", background: "#f8fafc", borderTop: "1px solid #f1f5f9", display: "flex", flexDirection: "column", gap: 10, paddingTop: 14 }}>
          {[...registry].reverse().map((rec) => {
            const isActive = rec.agentId === activeAgentId;
            return (
              <div
                key={rec.agentId}
                style={{
                  borderRadius: 12,
                  border: `1.5px solid ${isActive ? "#6366f1" : "#e2e8f0"}`,
                  background: isActive ? "#f5f3ff" : "white",
                  padding: "10px 14px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                  transition: "border-color 0.15s, background 0.15s",
                  cursor: "pointer",
                }}
                onClick={() => onLoadAgent(rec)}
              >
                {/* Left: Agent info */}
                <div style={{ display: "flex", alignItems: "center", gap: 12, flex: 1, minWidth: 0 }}>
                  <div style={{ width: 36, height: 36, borderRadius: 10, background: isActive ? "#ede9fe" : "#f1f5f9", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <Bot size={18} color={isActive ? "#6366f1" : "#94a3b8"} />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: "#1e293b", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {rec.agentName}
                      </span>
                      {isActive && (
                        <span style={{ borderRadius: 9999, background: "#d1fae5", border: "1px solid #6ee7b7", color: "#059669", fontSize: 9, fontWeight: 800, padding: "2px 7px", letterSpacing: "0.06em" }}>
                          ● ACTIVE
                        </span>
                      )}
                      <ProviderBadge provider={rec.provider || rec.model || "openai"} />
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 2, flexWrap: "wrap" }}>
                      <span style={{ fontSize: 10, color: "#94a3b8", fontFamily: "monospace" }}>{rec.agentId}</span>
                      <span style={{ display: "flex", alignItems: "center", gap: 3, fontSize: 10, color: "#94a3b8" }}>
                        <Clock size={9} /> {relativeTime(rec.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right: Actions */}
                <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
                  {!isActive && (
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); onLoadAgent(rec); }}
                      style={{ borderRadius: 8, background: "#eef2ff", color: "#6366f1", border: "1px solid #c7d2fe", fontSize: 11, fontWeight: 700, padding: "5px 10px", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 4 }}
                      title="Load this agent"
                    >
                      Load <ArrowRight size={11} />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); onDeleteAgent(rec.agentId); }}
                    style={{ borderRadius: 8, background: "white", color: "#e11d48", border: "1px solid #fecdd3", fontSize: 11, fontWeight: 700, padding: "5px 8px", cursor: "pointer" }}
                    title="Remove from registry"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
