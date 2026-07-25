"use client";

import React, { useState } from "react";
import { X, Rocket, CheckCircle, Copy } from "lucide-react";
import { deployAgentWithBackend } from "@/utils/apiClient";

interface DeploymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  agentName: string;
  agentId?: string;
  apiKey?: string;
}

export const DeploymentModal: React.FC<DeploymentModalProps> = ({ isOpen, onClose, agentName, agentId, apiKey }) => {
  const [deploying, setDeploying] = useState(false);
  const [result, setResult] = useState<{ apiKey: string; endpointUrl: string; curlSnippet?: string } | null>(null);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  async function deploy() {
    setDeploying(true);
    const res = await deployAgentWithBackend(agentId || "lyzr_agent_active", agentName, apiKey);
    if (res?.apiKey) setResult({ apiKey: res.apiKey, endpointUrl: res.endpointUrl, curlSnippet: res.curlSnippet });
    setDeploying(false);
  }

  function handleClose() {
    setResult(null);
    onClose();
  }

  function copyKey() {
    if (result?.apiKey) {
      navigator.clipboard.writeText(result.apiKey);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", padding: 16, background: "rgba(15,23,42,0.4)", backdropFilter: "blur(4px)" }}>
      <div style={{ width: "100%", maxWidth: 520, borderRadius: 20, border: "1px solid #e2e8f0", background: "white", padding: 24, boxShadow: "0 20px 60px rgba(0,0,0,0.15)" }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid #f1f5f9", paddingBottom: 12, marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Rocket size={18} color="#6366f1" />
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: "#1e293b" }}>Deploy: {agentName}</h3>
          </div>
          <button onClick={handleClose} style={{ background: "none", border: "none", cursor: "pointer", color: "#94a3b8", padding: 4, borderRadius: 8 }}><X size={16} /></button>
        </div>

        {!result ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <p style={{ margin: 0, fontSize: 13, color: "#475569", lineHeight: 1.6 }}>
              Confirm deploying <strong>{agentName}</strong> to a live production REST API endpoint via the Express backend proxy.
            </p>
            <div style={{ borderRadius: 12, border: "1px solid #e2e8f0", background: "#f8fafc", padding: 14, display: "flex", flexDirection: "column", gap: 8 }}>
              {[
                { label: "Environment", value: "Production (Live)" },
                { label: "Backend", value: "Node.js Express Proxy" },
                { label: "Auth Method", value: "Bearer API Key" },
              ].map(r => (
                <div key={r.label} style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                  <span style={{ fontWeight: 600, color: "#475569" }}>{r.label}</span>
                  <span style={{ color: "#1e293b", fontWeight: 600 }}>{r.value}</span>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
              <button onClick={handleClose} style={{ borderRadius: 10, border: "1px solid #e2e8f0", background: "white", padding: "8px 16px", fontSize: 12, fontWeight: 600, cursor: "pointer", color: "#475569" }}>Cancel</button>
              <button onClick={deploy} disabled={deploying} style={{ borderRadius: 10, background: "linear-gradient(to right, #6366f1, #4338ca)", border: "none", padding: "8px 18px", fontSize: 12, fontWeight: 700, color: "white", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6, opacity: deploying ? 0.7 : 1 }}>
                {deploying ? (
                  <><span style={{ width: 12, height: 12, border: "2px solid white", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} /> Deploying...</>
                ) : <><Rocket size={13} /> Confirm & Deploy</>}
              </button>
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ borderRadius: 10, border: "1px solid #bbf7d0", background: "#f0fdf4", padding: 10, display: "flex", alignItems: "center", gap: 8, fontSize: 12, fontWeight: 700, color: "#16a34a" }}>
              <CheckCircle size={15} /> {agentName} is live on Lyzr Platform!
            </div>

            {/* API Key */}
            <div>
              <label style={{ display: "block", fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "#94a3b8", marginBottom: 6 }}>Production API Key</label>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderRadius: 8, border: "1px solid #e2e8f0", background: "#f8fafc", padding: "8px 12px" }}>
                <code style={{ fontSize: 12, color: "#1e293b", fontFamily: "monospace" }}>{result.apiKey}</code>
                <button onClick={copyKey} style={{ background: "none", border: "none", cursor: "pointer", color: "#6366f1", fontSize: 11, fontWeight: 700, display: "flex", alignItems: "center", gap: 4 }}>
                  <Copy size={12} />{copied ? "Copied!" : "Copy"}
                </button>
              </div>
            </div>

            {/* Endpoint */}
            <div>
              <label style={{ display: "block", fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "#94a3b8", marginBottom: 6 }}>REST Endpoint URL</label>
              <div style={{ borderRadius: 8, border: "1px solid #e2e8f0", background: "#f8fafc", padding: "8px 12px", overflow: "hidden" }}>
                <code style={{ fontSize: 11, color: "#475569", fontFamily: "monospace", wordBreak: "break-all" }}>{result.endpointUrl}</code>
              </div>
            </div>

            {/* cURL */}
            {result.curlSnippet && (
              <div>
                <label style={{ display: "block", fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "#94a3b8", marginBottom: 6 }}>cURL Snippet</label>
                <pre style={{ borderRadius: 8, background: "#0f172a", padding: 12, fontSize: 11, color: "#34d399", fontFamily: "monospace", overflowX: "auto", margin: 0, whiteSpace: "pre-wrap", wordBreak: "break-all" }}>
                  {result.curlSnippet}
                </pre>
              </div>
            )}

            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button onClick={handleClose} style={{ borderRadius: 10, background: "#6366f1", border: "none", padding: "8px 18px", fontSize: 12, fontWeight: 700, color: "white", cursor: "pointer" }}>Done</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
