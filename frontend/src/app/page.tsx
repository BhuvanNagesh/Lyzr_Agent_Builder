"use client";

import React, { useState, useEffect } from "react";
import { HeaderBanner } from "@/components/HeaderBanner";
import { VisualBuilder, AgentConfig, Preset } from "@/components/VisualBuilder";
import { MonacoEditorPanel } from "@/components/MonacoEditorPanel";
import { AgentActionPanel } from "@/components/AgentActionPanel";
import { SandboxChatPanel } from "@/components/SandboxChatPanel";
import { DeploymentModal } from "@/components/DeploymentModal";
import { ApiKeyManager, ApiKeyItem, DEFAULT_KEY_ITEMS } from "@/components/ApiKeyManager";
import { AgentRegistry, AgentRecord } from "@/components/AgentRegistry";
import { generatePythonDSL, validateAST } from "@/utils/dslGenerator";
import { generateAgentWithBackend } from "@/utils/apiClient";
import { Sliders, Code2, Cpu, ArrowRight, ArrowLeft, Activity, Rocket, Play, Trash2, ChevronDown, ChevronUp } from "lucide-react";

const INITIAL_CONFIG: AgentConfig = {
  agentName: "Medical Report Assistant",
  agentTypes: ["rag_agent", "tool_agent"],
  role: "You are a careful clinical assistant analyzing patient reports.",
  goal: "Examine uploaded medical reports and provide evidence-backed explanations.",
  instructions: "Answer professionally. Never invent diagnoses or medications. If confidence is under 70%, advise consulting a qualified physician.",
  outputFormat: "markdown",
  confidenceThreshold: 70,
  provider: "openai",
  modelName: "gpt-4o",
  temperature: 0.2,
  memoryEnabled: true,
  shortTermMemory: true,
  longTermMemory: false,
  tools: ["document_retriever", "pdf_parser", "qdrant_vector_db"],
  guardrails: ["prompt_injection_protection", "pii_masking"],
};

const REGISTRY_KEY = "hidevs_agent_registry";

function loadRegistry(): AgentRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(REGISTRY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

function saveRegistry(registry: AgentRecord[]) {
  if (typeof window === "undefined") return;
  try { localStorage.setItem(REGISTRY_KEY, JSON.stringify(registry)); } catch { }
}

export default function AgentBuilderPage() {
  const [activeTab, setActiveTab] = useState<"build" | "deploy">("build");
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);
  const [config, setConfig] = useState<AgentConfig>(INITIAL_CONFIG);
  const [apiKeys, setApiKeys] = useState<ApiKeyItem[]>(DEFAULT_KEY_ITEMS);
  const [pythonCode, setPythonCode] = useState<string>(generatePythonDSL(INITIAL_CONFIG, DEFAULT_KEY_ITEMS));
  const [validationError, setValidationError] = useState<string | null>(null);
  const [buildStatus, setBuildStatus] = useState<"idle" | "building" | "success" | "error">("idle");
  const [builtAgent, setBuiltAgent] = useState<{
    agentId: string; agentName: string; role: string; status: string; config: AgentConfig;
  } | null>(null);
  const [registry, setRegistry] = useState<AgentRecord[]>([]);
  const [isDeployOpen, setIsDeployOpen] = useState(false);
  const [deployAgentId, setDeployAgentId] = useState<string | null>(null);
  const [deployRegistryOpen, setDeployRegistryOpen] = useState(true);

  useEffect(() => { setRegistry(loadRegistry()); }, []);

  const lyzrApiKey = apiKeys.find((k) => k.id === "lyzr")?.keyValue || "";

  function handleVisualChange(updated: AgentConfig) {
    setConfig(updated);
    const code = generatePythonDSL(updated, apiKeys);
    setPythonCode(code);
    setValidationError(validateAST(code));
  }

  function handleApplyPreset(preset: Preset) {
    const merged: AgentConfig = {
      ...INITIAL_CONFIG,
      ...preset.config,
    } as AgentConfig;
    setConfig(merged);
    const code = generatePythonDSL(merged, apiKeys);
    setPythonCode(code);
    setValidationError(validateAST(code));
  }

  function handleKeysChange(updatedKeys: ApiKeyItem[]) {
    setApiKeys(updatedKeys);
    const code = generatePythonDSL(config, updatedKeys);
    setPythonCode(code);
    setValidationError(validateAST(code));
  }

  function handleCodeChange(newCode: string) {
    setPythonCode(newCode);
    setValidationError(validateAST(newCode));
  }

  function handleResetCode() {
    const code = generatePythonDSL(config);
    setPythonCode(code);
    setValidationError(validateAST(code));
  }

  async function handleGenerate() {
    const err = validateAST(pythonCode);
    if (err) { setValidationError(err); return; }
    setBuildStatus("building");
    setValidationError(null);
    let response;
    try {
      response = await generateAgentWithBackend(pythonCode, lyzrApiKey);
    } catch {
      setBuildStatus("error");
      setValidationError("Cannot reach backend server at localhost:5000. Make sure the Express server is running.");
      return;
    }
    if (response?.success) {
      setBuildStatus("success");
      const record: AgentRecord = {
        agentId: response.agentId,
        agentName: response.agentName || "Custom Agent",
        role: response.agentRole || config.role,
        status: response.status || "Active & Ready",
        provider: response.agentProvider || config.provider,
        model: response.agentModel || config.modelName,
        createdAt: new Date().toISOString(),
        config: { ...config },
      };
      setBuiltAgent(record);
      const updated = [record, ...registry.filter((r) => r.agentId !== record.agentId)];
      setRegistry(updated);
      saveRegistry(updated);
      setCurrentStep(3);
    } else {
      setBuildStatus("error");
      setValidationError(response?.error || "Backend error generating agent.");
    }
  }

  function handleDeleteAgent() {
    setBuiltAgent(null);
    setBuildStatus("idle");
  }

  function handleRegistryDeleteAgent(agentId: string) {
    const updated = registry.filter((r) => r.agentId !== agentId);
    setRegistry(updated);
    saveRegistry(updated);
    if (builtAgent?.agentId === agentId) {
      setBuiltAgent(null);
      setBuildStatus("idle");
    }
    if (deployAgentId === agentId) setDeployAgentId(null);
  }

  function handleRegistryClearAll() {
    setRegistry([]);
    saveRegistry([]);
    setBuiltAgent(null);
    setBuildStatus("idle");
    setDeployAgentId(null);
  }

  function handleRegistryLoadAgent(record: AgentRecord) {
    setBuiltAgent({
      agentId: record.agentId,
      agentName: record.agentName,
      role: record.role,
      status: record.status,
      config: { ...record.config },
    });
    setConfig({ ...record.config });
    setBuildStatus("success");
    setCurrentStep(3);
  }

  function selectDeployAgent(agentId: string) {
    setDeployAgentId(agentId);
    const record = registry.find(r => r.agentId === agentId);
    if (record) {
      setBuiltAgent({
        agentId: record.agentId,
        agentName: record.agentName,
        role: record.role,
        status: record.status,
        config: { ...record.config },
      });
    }
  }

  const STEPS = [
    { num: 1, label: "Visual Configuration", Icon: Sliders },
    { num: 2, label: "agent.py Specification", Icon: Code2 },
    { num: 3, label: "Action Dashboard & Sandbox", Icon: Cpu },
  ] as const;

  return (
    <main style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "linear-gradient(to bottom, #f8fafc, white, #f1f5f9)", fontFamily: "var(--font-sans)", paddingBottom: 64 }}>
      <HeaderBanner
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        activeAgentsCount={registry.length}
        buildStatus={buildStatus}
        lyzrConnected={Boolean(lyzrApiKey.trim())}
      />

      <div style={{ maxWidth: 1150, width: "100%", margin: "0 auto", padding: "24px 24px", flex: 1, display: "flex", flexDirection: "column", gap: 24 }}>

        {/* Deploy Tab */}
        {activeTab === "deploy" && (
          <div style={{ borderRadius: 16, border: "1px solid #e2e8f0", background: "white", padding: 24 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid #f1f5f9", paddingBottom: 16, marginBottom: 24 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 40, height: 40, borderRadius: "50%", background: "#eef2ff", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Rocket size={20} color="#6366f1" />
                </div>
                <div>
                  <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#1e293b" }}>Production Deployment</h2>
                  <p style={{ margin: 0, fontSize: 12, color: "#64748b" }}>Select an agent and deploy to live REST endpoints with API keys.</p>
                </div>
              </div>
              <button
                onClick={() => setDeployRegistryOpen(!deployRegistryOpen)}
                style={{ borderRadius: 8, border: "1px solid #e2e8f0", background: "white", padding: "6px 12px", fontSize: 11, fontWeight: 700, color: "#475569", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6 }}
              >
                {deployRegistryOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />} Agents ({registry.length})
              </button>
            </div>

            {deployRegistryOpen && registry.length > 0 && (
              <div style={{ marginBottom: 24, borderRadius: 12, border: "1px solid #e2e8f0", background: "#f8fafc", padding: 16, maxHeight: 300, overflow: "auto" }}>
                <p style={{ margin: "0 0 12px", fontSize: 12, fontWeight: 700, color: "#64748b" }}>Select Agent for Deployment</p>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {registry.map((rec) => (
                    <div
                      key={rec.agentId}
                      onClick={() => selectDeployAgent(rec.agentId)}
                      style={{
                        display: "flex", alignItems: "center", justifyContent: "space-between",
                        padding: "10px 14px", borderRadius: 10,
                        border: `1.5px solid ${deployAgentId === rec.agentId ? "#6366f1" : "#e2e8f0"}`,
                        background: deployAgentId === rec.agentId ? "#eef2ff" : "white",
                        cursor: "pointer", textAlign: "left", width: "100%",
                        transition: "border-color 0.15s, background 0.15s"
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1, minWidth: 0 }}>
                        <div style={{ width: 32, height: 32, borderRadius: 8, background: "#eef2ff", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                          <Rocket size={16} color="#6366f1" />
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "#1e293b", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                            {rec.agentName}
                          </p>
                          <p style={{ margin: 0, fontSize: 11, color: "#64748b" }}>
                            {rec.provider} · {rec.model} · {new Date(rec.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        {deployAgentId === rec.agentId && (
                          <span style={{ borderRadius: 9999, background: "#eef2ff", padding: "2px 8px", fontSize: 10, fontWeight: 700, color: "#6366f1", border: "1px solid #c7d2fe" }}>
                            Selected
                          </span>
                        )}
                        <button
                          onClick={(e) => { e.stopPropagation(); setDeployAgentId(rec.agentId); setIsDeployOpen(true); }}
                          style={{ borderRadius: 6, background: "#eef2ff", border: "1px solid #c7d2fe", color: "#6366f1", fontSize: 10, fontWeight: 700, padding: "4px 8px", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 4 }}
                          title="Deploy"
                        >
                          <Rocket size={11} /> Deploy
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); handleRegistryDeleteAgent(rec.agentId); }}
                          style={{ borderRadius: 6, background: "white", border: "1px solid #fecdd3", color: "#e11d48", fontSize: 10, fontWeight: 700, padding: "4px 8px", cursor: "pointer" }}
                          title="Delete agent"
                        >
                          <Trash2 size={11} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {deployAgentId ? (
              <div style={{ borderRadius: 12, background: "#f8fafc", border: "1px solid #e2e8f0", padding: 16, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div>
                  <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: "#1e293b" }}>{registry.find(r => r.agentId === deployAgentId)?.agentName}</p>
                  <p style={{ margin: 0, fontSize: 12, color: "#64748b" }}>ID: {deployAgentId} · Ready for production deployment</p>
                </div>
                <button onClick={() => setIsDeployOpen(true)} style={primaryBtn}>
                  <Rocket size={14} /> Deploy to Production
                </button>
              </div>
            ) : (
              <div style={{ textAlign: "center", padding: "40px 20px", display: "flex", flexDirection: "column", alignItems: "center", gap: 16, borderRadius: 16, border: "2px dashed #e2e8f0", background: "#f8fafc" }}>
                <p style={{ margin: 0, color: "#64748b", fontSize: 13, maxWidth: 360, lineHeight: 1.6 }}>
                  No agent selected. Expand the agent list above and select one to deploy.
                </p>
                <button onClick={() => { setActiveTab("build"); setCurrentStep(1); }} style={secondaryBtn}>
                  <Sliders size={14} /> Configure & Build Agent
                </button>
              </div>
            )}
          </div>
        )}

        {/* Build Tab */}
        {activeTab === "build" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

            {/* Multi-Provider LLM & Lyzr API Keys Manager — ONLY in Steps 1 & 2, NOT Step 3 */}
            {currentStep !== 3 && (
              <ApiKeyManager keys={apiKeys} onChangeKeys={handleKeysChange} />
            )}

            {/* Step Wizard Header */}
            <div style={{ display: "flex", borderBottom: "1px solid #e2e8f0", paddingBottom: 16, gap: 12 }}>
              {STEPS.map((s) => {
                const isCurrent = s.num === currentStep;
                const isCompleted = s.num < currentStep || (s.num === 3 && builtAgent !== null);
                return (
                  <button
                    key={s.num}
                    type="button"
                    onClick={() => setCurrentStep(s.num)}
                    style={{
                      flex: 1,
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      padding: "10px 14px",
                      borderRadius: 12,
                      border: "1px solid",
                      borderColor: isCurrent ? "#6366f1" : isCompleted ? "#cbd5e1" : "#e2e8f0",
                      background: isCurrent ? "#eef2ff" : "white",
                      cursor: "pointer",
                      textAlign: "left",
                    }}
                  >
                    <div
                      style={{
                        width: 26,
                        height: 26,
                        borderRadius: "50%",
                        background: isCurrent ? "#6366f1" : isCompleted ? "#22c55e" : "#f1f5f9",
                        color: isCurrent || isCompleted ? "white" : "#64748b",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 11,
                        fontWeight: 700,
                        flexShrink: 0,
                      }}
                    >
                      {isCompleted && !isCurrent ? "✓" : s.num}
                    </div>
                    <div>
                      <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: isCurrent ? "#6366f1" : "#94a3b8" }}>Step {s.num}</div>
                      <div style={{ fontSize: 12, fontWeight: 700, color: isCurrent ? "#1e293b" : "#64748b" }}>{s.label}</div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Step 1: Visual Config */}
            {currentStep === 1 && (
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <VisualBuilder config={config} onChange={handleVisualChange} onApplyPreset={handleApplyPreset} />
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <button
                    type="button"
                    onClick={handleGenerate}
                    disabled={buildStatus === "building" || !!validationError}
                    style={{ ...primaryBtn, opacity: (buildStatus === "building" || !!validationError) ? 0.5 : 1 }}
                  >
                    <Play size={14} fill="white" />
                    {buildStatus === "building" ? "Building Agent..." : "Quick Build & Test Agent →"}
                  </button>
                  <button type="button" onClick={() => setCurrentStep(2)} style={secondaryBtn}>
                    Next: Review agent.py <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            )}

            {/* Step 2: Monaco Editor */}
            {currentStep === 2 && (
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div style={{ height: 520 }}>
                  <MonacoEditorPanel
                    code={pythonCode}
                    onChangeCode={handleCodeChange}
                    validationError={validationError}
                    onGenerate={handleGenerate}
                    onReset={handleResetCode}
                    isBuilding={buildStatus === "building"}
                  />
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <button type="button" onClick={() => setCurrentStep(1)} style={secondaryBtn}>
                    <ArrowLeft size={14} /> Back to Visual Config
                  </button>
                  <button
                    type="button"
                    onClick={handleGenerate}
                    disabled={buildStatus === "building" || !!validationError}
                    style={{ ...primaryBtn, opacity: (buildStatus === "building" || !!validationError) ? 0.5 : 1 }}
                  >
                    {buildStatus === "building" ? "Building Agent..." : "Generate Agent →"}
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Action Dashboard & Live Sandbox — Agent Registry HERE only */}
            {currentStep === 3 && (
              <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1.2fr", gap: 16, minHeight: 480 }}>
                  <AgentActionPanel
                    builtAgent={builtAgent}
                    onOpenDeployModal={() => setIsDeployOpen(true)}
                    onDeleteAgent={handleDeleteAgent}
                  />
                  <SandboxChatPanel
                    builtAgent={builtAgent}
                    onOpenDeployModal={() => setIsDeployOpen(true)}
                    apiKey={lyzrApiKey}
                  />
                </div>

                {/* Agent Registry — only in Step 3 */}
                <AgentRegistry
                  registry={registry}
                  activeAgentId={builtAgent?.agentId ?? null}
                  onLoadAgent={handleRegistryLoadAgent}
                  onDeleteAgent={handleRegistryDeleteAgent}
                  onClearAll={handleRegistryClearAll}
                />

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <button type="button" onClick={() => setCurrentStep(2)} style={secondaryBtn}>
                    <ArrowLeft size={14} /> Back to agent.py
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

      </div>

      <DeploymentModal isOpen={isDeployOpen} onClose={() => setIsDeployOpen(false)} agentName={builtAgent?.agentName || config.agentName} agentId={builtAgent?.agentId} apiKey={lyzrApiKey} />
    </main>
  );
}

function EmptyState({ onGoToBuild, onQuickBuild }: { onGoToBuild: () => void; onQuickBuild: () => void }) {
  return (
    <div style={{ textAlign: "center", padding: "40px 20px", display: "flex", flexDirection: "column", alignItems: "center", gap: 16, borderRadius: 16, border: "2px dashed #e2e8f0", background: "#f8fafc" }}>
      <p style={{ margin: 0, color: "#64748b", fontSize: 13, maxWidth: 360, lineHeight: 1.6 }}>
        No active agent built yet. Configure your agent or quick-build with default settings to start live benchmarking and deployment.
      </p>
      <div style={{ display: "flex", gap: 12 }}>
        <button onClick={onGoToBuild} style={secondaryBtn}>
          <Sliders size={14} /> Configure Visual Builder
        </button>
        <button onClick={onQuickBuild} style={primaryBtn}>
          <Play size={14} fill="white" /> Quick Build Agent
        </button>
      </div>
    </div>
  );
}

const primaryBtn: React.CSSProperties = {
  display: "inline-flex", alignItems: "center", gap: 8,
  borderRadius: 12, background: "linear-gradient(to right, #6366f1, #4338ca)",
  border: "none", padding: "10px 22px", fontSize: 13, fontWeight: 700,
  color: "white", cursor: "pointer", boxShadow: "0 4px 12px rgba(99,102,241,0.3)",
  transition: "opacity 0.15s",
};

const secondaryBtn: React.CSSProperties = {
  display: "inline-flex", alignItems: "center", gap: 8,
  borderRadius: 12, background: "white", border: "1.5px solid #e2e8f0",
  padding: "10px 18px", fontSize: 13, fontWeight: 700,
  color: "#475569", cursor: "pointer",
};

const outlineBtn: React.CSSProperties = {
  display: "inline-flex", alignItems: "center", gap: 8,
  borderRadius: 12, background: "#eef2ff", border: "1.5px solid #6366f1",
  padding: "10px 18px", fontSize: 13, fontWeight: 700,
  color: "#6366f1", cursor: "pointer",
};