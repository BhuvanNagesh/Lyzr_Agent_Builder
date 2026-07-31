"use client";

import React from "react";
import { Sparkles, Rocket, Cpu, ShieldCheck } from "lucide-react";

interface HeaderBannerProps {
  activeTab: "build" | "deploy";
  setActiveTab: (tab: "build" | "deploy") => void;
  activeAgentsCount: number;
  buildStatus: "idle" | "building" | "success" | "error";
  lyzrConnected?: boolean;
}

export const HeaderBanner: React.FC<HeaderBannerProps> = ({
  activeTab,
  setActiveTab,
  activeAgentsCount,
  buildStatus,
  lyzrConnected = false,
}) => {
  return (
    <header style={{ borderBottom: "1px solid var(--border-default)", background: "var(--bg-surface)", boxShadow: "0 1px 6px rgba(0,0,0,0.04)" }}>
      {/* Announcement Banner */}
      <div style={{ background: "linear-gradient(to right, var(--accent-light), var(--bg-surface), var(--warning-bg))", padding: "8px 16px", textAlign: "center", borderBottom: "1px solid var(--border-subtle)", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
        <Sparkles size={14} style={{ color: "var(--brand)" }} />
        <span style={{ fontSize: 12, fontWeight: 600, color: "var(--text-secondary)" }}>
          HiDevs Agent Builder — Powered by Lyzr ADK Python SDK & REST API v3
        </span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 4, borderRadius: 9999, background: "var(--accent-light)", padding: "2px 8px", fontSize: 10, fontWeight: 700, color: "var(--brand)", border: "1px solid var(--brand)" }}>
          v1.0 Ready
        </span>
      </div>

      {/* Main Nav */}
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "16px 24px 0" }}>
        {/* Top Row: Title + Stats */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, paddingBottom: 16, borderBottom: "1px solid var(--border-subtle)", flexWrap: "wrap" }}>
          {/* Title */}
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
              <span style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.18em", color: "var(--brand)" }}>HiDevs Studio / Agent Builder</span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 4, borderRadius: 9999, background: "var(--success-bg)", padding: "2px 8px", fontSize: 10, fontWeight: 700, color: "var(--success-text)", border: "1px solid var(--success-border)" }}>
                <ShieldCheck size={11} /> Live Backend Proxy
              </span>
            </div>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: "var(--text-primary)", letterSpacing: "-0.02em" }}>
              Hey Builder, build your custom Lyzr Agent
            </h1>
            <p style={{ margin: "4px 0 0", fontSize: 12, color: "var(--text-muted)" }}>
              Configure visually or edit <code style={{ fontFamily: "monospace", color: "var(--brand)" }}>agent.py</code> using Lyzr ADK Python SDK. Both stay in sync.
            </p>
          </div>

          {/* Metrics Bar */}
          <div style={{ display: "flex", alignItems: "center", borderRadius: 16, border: "1px solid var(--border-default)", background: "var(--bg-primary)", padding: "6px", boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
            <Metric label="Active Agents" value={String(activeAgentsCount)} color="var(--brand)" borderRight />
            <Metric label="Library" value="13 steps" color="var(--warning-text)" borderRight />
            <Metric
              label="Lyzr Engine"
              value={lyzrConnected ? "Active" : "Simulation"}
              color={lyzrConnected ? "var(--success-text)" : "var(--text-muted)"}
              pulse={lyzrConnected}
              borderRight
            />
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "4px 16px" }}>
              <span style={{ fontSize: 9, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--text-muted)" }}>Build Status</span>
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
                <span style={{ borderRadius: 9999, background: "var(--success-bg)", padding: "1px 7px", fontSize: 9, fontWeight: 700, textTransform: "uppercase", color: "var(--success-text)" }}>{badge}</span>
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
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "4px 14px", borderRight: borderRight ? "1px solid var(--border-subtle)" : undefined }}>
      <span style={{ fontSize: 9, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--text-muted)" }}>{label}</span>
      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
        {pulse && <span style={{ width: 7, height: 7, borderRadius: "50%", background: color, display: "inline-block", animation: "pulse 1.5s infinite" }} />}
        <span style={{ fontSize: 14, fontWeight: 800, color, marginTop: 2 }}>{value}</span>
      </div>
    </div>
  );
}
