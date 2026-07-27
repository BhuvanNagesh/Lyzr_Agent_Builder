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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in" style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(6px)" }} onClick={handleClose}>
      <div
        className="flex flex-col w-full animate-slide-down"
        style={{
          maxWidth: 520,
          borderRadius: "var(--radius-xl)",
          background: "var(--bg-surface)",
          border: "1px solid var(--border-default)",
          boxShadow: "var(--shadow-xl)",
          overflow: "hidden",
        }}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: "1px solid var(--border-default)" }}>
          <div className="flex items-center gap-2.5">
            <div className="flex items-center justify-center" style={{ width: 34, height: 34, borderRadius: "var(--radius-md)", background: "var(--accent-light)" }}>
              <Rocket size={16} style={{ color: "var(--brand)" }} />
            </div>
            <h3 className="text-sm font-bold m-0" style={{ color: "var(--text-primary)" }}>Deploy: {agentName}</h3>
          </div>
          <button onClick={handleClose} className="btn-ghost btn-icon-sm" aria-label="Close">
            <X size={15} />
          </button>
        </div>

        <div className="px-5 py-4 flex flex-col gap-4">
          {!result ? (
            <>
              <p className="text-sm leading-relaxed m-0" style={{ color: "var(--text-secondary)" }}>
                Confirm deploying <strong>{agentName}</strong> to a live production REST API endpoint.
              </p>
              <div className="flex flex-col gap-2 px-4 py-3" style={{ borderRadius: "var(--radius-md)", border: "1px solid var(--border-default)", background: "var(--bg-primary)" }}>
                {[
                  { label: "Environment", value: "Production (Live)" },
                  { label: "Backend", value: "Node.js Express Proxy" },
                  { label: "Auth Method", value: "Bearer API Key" },
                ].map(r => (
                  <div key={r.label} className="flex justify-between text-xs">
                    <span style={{ color: "var(--text-muted)" }}>{r.label}</span>
                    <span className="font-semibold" style={{ color: "var(--text-primary)" }}>{r.value}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button onClick={handleClose} className="btn-secondary text-xs px-4 py-2">Cancel</button>
                <button onClick={deploy} disabled={deploying} className="btn-primary text-xs px-4 py-2 gap-1.5" style={{ borderRadius: "var(--radius-sm)" }}>
                  {deploying ? (
                    <><div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" /> Deploying...</>
                  ) : (
                    <><Rocket size={12} /> Confirm & Deploy</>
                  )}
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2.5 px-3 py-2.5 text-xs font-bold" style={{ borderRadius: "var(--radius-md)", border: "1px solid var(--success-border)", background: "var(--success-bg)", color: "var(--success-text)" }}>
                <CheckCircle size={14} /> {agentName} is live on Lyzr Platform!
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>Production API Key</span>
                <div className="flex items-center justify-between px-3 py-2" style={{ borderRadius: "var(--radius-sm)", border: "1px solid var(--border-default)", background: "var(--bg-primary)" }}>
                  <code className="text-xs font-mono truncate" style={{ color: "var(--text-primary)" }}>{result.apiKey}</code>
                  <button onClick={copyKey} className="btn-ghost text-[10px] gap-1 px-2 py-1 flex-shrink-0">
                    <Copy size={11} /> {copied ? "Copied!" : "Copy"}
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>REST Endpoint URL</span>
                <div className="px-3 py-2 overflow-hidden" style={{ borderRadius: "var(--radius-sm)", border: "1px solid var(--border-default)", background: "var(--bg-primary)" }}>
                  <code className="text-xs font-mono break-all" style={{ color: "var(--text-muted)" }}>{result.endpointUrl}</code>
                </div>
              </div>

              {result.curlSnippet && (
                <div className="flex flex-col gap-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>cURL Snippet</span>
                  <pre className="text-xs font-mono overflow-x-auto whitespace-pre-wrap break-all px-3 py-2.5" style={{ borderRadius: "var(--radius-sm)", background: "var(--bg-tertiary)", color: "var(--success-text)" }}>
                    {result.curlSnippet}
                  </pre>
                </div>
              )}

              <div className="flex justify-end pt-2">
                <button onClick={handleClose} className="btn-primary text-xs px-5 py-2" style={{ borderRadius: "var(--radius-sm)" }}>Done</button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
