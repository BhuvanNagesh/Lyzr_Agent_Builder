"use client";

import React from "react";
import { Sparkles, Activity, Rocket, Cpu, ShieldCheck } from "lucide-react";

import { PRESETS } from "./VisualBuilder";

interface HeaderBannerProps {
  activeTab: "build" | "deploy";
  setActiveTab: (tab: "build" | "deploy") => void;
  activeAgentsCount: number;
  buildStatus: "idle" | "building" | "success" | "error";
  presetsCount?: number;
  lyzrConnected?: boolean;
}

export const HeaderBanner: React.FC<HeaderBannerProps> = ({
  activeTab,
  setActiveTab,
  activeAgentsCount,
  buildStatus,
  presetsCount,
  lyzrConnected = false,
}) => {
  return (
    <header style={{ borderBottom: "1px solid #e2e8f0", background: "white", boxShadow: "0 1px 6px rgba(0,0,0,0.04)" }}>
      {/* Announcement Banner */}
      <div style={{ background: "linear-gradient(to right, #f5f3ff, white, #fffbeb)", padding: "8px 16px", textAlign: "center", borderBottom: "1px solid #f1f5f9", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
        <Sparkles size={14} color="#6366f1" />
        <span style={{ fontSize: 12, fontWeight: 600, color: "#475569" }}>
          HiDevs Agent Builder — Powered by Lyzr ADK Python SDK & REST API v3
        </span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 4, borderRadius: 9999, background: "#eef2ff", padding: "2px 8px", fontSize: 10, fontWeight: 700, color: "#6366f1", border: "1px solid #c7d2fe" }}>
          v1.0 Ready
        </span>
      </div>

      {/* Main Nav */}
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "16px 24px 0" }}>
        {/* Top Row: Title + Stats */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, paddingBottom: 16, borderBottom: "1px solid #f1f5f9", flexWrap: "wrap" }}>
          {/* Title */}
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
              <span style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.18em", color: "#6366f1" }}>HiDevs Studio / Agent Builder</span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 4, borderRadius: 9999, background: "#f0fdf4", padding: "2px 8px", fontSize: 10, fontWeight: 700, color: "#16a34a", border: "1px solid #bbf7d0" }}>
                <ShieldCheck size={11} /> Live Backend Proxy
              </span>
            </div>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: "#1e293b", letterSpacing: "-0.02em" }}>
              Hey Builder, build your custom Lyzr Agent
            </h1>
            <p style={{ margin: "4px 0 0", fontSize: 12, color: "#64748b" }}>
              Configure visually or edit <code style={{ fontFamily: "monospace", color: "#6366f1" }}>agent.py</code> using Lyzr ADK Python SDK. Both stay in sync.
            </p>
          </div>

          {/* Metrics Bar */}
          <div style={{ display: "flex", alignItems: "center", borderRadius: 16, border: "1px solid #e2e8f0", background: "#f8fafc", padding: "6px", boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
            <Metric label="Active Agents" value={String(activeAgentsCount)} color="#6366f1" borderRight />
            <Metric label="Presets" value={String(presetsCount || PRESETS.length)} color="#d97706" borderRight />
            <Metric
              label="Lyzr Engine"
              value={lyzrConnected ? "Active" : "Simulation"}
              color={lyzrConnected ? "#16a34a" : "#64748b"}
              pulse={lyzrConnected}
              borderRight
            />
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "4px 16px" }}>
              <span style={{ fontSize: 9, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", color: "#94a3b8" }}>Build Status</span>
              <span className="build-status" data-status={buildStatus}>{buildStatus}</span>
            </div>
          </div>
        </div>

        {/* Tab Bar */}
        <div style={{ display: "flex", gap: 4, paddingTop: 4 }}>
          {[
            { id: "build" as const, label: "Build", Icon: Cpu, badge: "Active" },
            { id: "deploy" as const, label: "Deploy", Icon: Rocket },
          ].map(({ id, label, Icon, badge }) => (
            <button
              key={id}
              type="button"
              className="nav-tab"
              data-active={activeTab === id ? "true" : "false"}
              onClick={() => setActiveTab(id)}
            >
              <Icon size={15} style={{ opacity: 0.7 }} />
              <span>{label}</span>
              {badge && (
                <span style={{ borderRadius: 9999, background: "#dcfce7", padding: "1px 7px", fontSize: 9, fontWeight: 700, textTransform: "uppercase", color: "#15803d" }}>{badge}</span>
              )}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
};

function Metric({ label, value, color, pulse, borderRight }: { label: string; value: string; color: string; pulse?: boolean; borderRight?: boolean }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "4px 14px", borderRight: borderRight ? "1px solid #e2e8f0" : undefined }}>
      <span style={{ fontSize: 9, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", color: "#94a3b8" }}>{label}</span>
      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
        {pulse && <span style={{ width: 7, height: 7, borderRadius: "50%", background: color, display: "inline-block", animation: "pulse 1.5s infinite" }} />}
        <span style={{ fontSize: 14, fontWeight: 800, color, marginTop: 2 }}>{value}</span>
      </div>
    </div>
  );
}
