"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { IDELayout } from "@/components/ide/IDELayout";
import { DeploymentModal } from "@/components/DeploymentModal";
import { TerminalPanel, LogEntry } from "@/components/TerminalPanel";
import { generatePythonDSL, validateAST } from "@/utils/dslGenerator";
import { generateAgentWithBackend } from "@/utils/apiClient";
import { AgentConfig } from "@/components/VisualBuilder";
import { ApiKeyItem, DEFAULT_KEY_ITEMS } from "@/components/ApiKeyManager";
import { AgentRecord } from "@/components/AgentRegistry";
import { FileCode, Play, Bot, Terminal, Rocket, Settings, Key, ChevronRight, ChevronDown, Plus, Trash2, FileCode as FileCodeIcon, RefreshCw } from "lucide-react";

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

interface EditorTab {
  id: string;
  label: string;
  icon: React.ReactNode;
  content: string;
  language: "python" | "javascript" | "typescript" | "json" | "yaml" | "markdown" | "text";
  dirty: boolean;
  readOnly?: boolean;
  onSave?: () => void;
  onClose?: () => void;
}

export default function AgentBuilderPage() {
  const [config, setConfig] = useState<AgentConfig>(INITIAL_CONFIG);
  const [apiKeys, setApiKeys] = useState<ApiKeyItem[]>(DEFAULT_KEY_ITEMS);
  const [pythonCode, setPythonCode] = useState<string>(() => generatePythonDSL(INITIAL_CONFIG, DEFAULT_KEY_ITEMS));
  const [validationError, setValidationError] = useState<string | null>(validateAST(pythonCode));
  const [buildStatus, setBuildStatus] = useState<"idle" | "building" | "success" | "error">("idle");
  const [builtAgent, setBuiltAgent] = useState<{
    agentId: string; agentName: string; role: string; status: string; config: AgentConfig;
  } | null>(null);
  const [registry, setRegistry] = useState<AgentRecord[]>([]);
  const [isDeployOpen, setIsDeployOpen] = useState(false);
  const [terminalLogs, setTerminalLogs] = useState<LogEntry[]>([]);
  const addLog = useCallback((text: string, level: LogEntry["level"] = "info") => {
    const now = new Date();
    const ts = now.toLocaleTimeString("en-US", { hour12: false });
    setTerminalLogs(prev => [...prev, { id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, timestamp: ts, text, level }]);
  }, []);

  const [activeSidebarView, setActiveSidebarView] = useState<"explorer" | "settings">("explorer");
  const [activePanelView, setActivePanelView] = useState<string>("terminal");
  const [panelHeight, setPanelHeight] = useState(1000);
  const [showSidebar, setShowSidebar] = useState(true);
  const [showPanel, setShowPanel] = useState(true);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);

  const [editorTabs, setEditorTabs] = useState<EditorTab[]>([]);
  const [activeTabId, setActiveTabId] = useState<string | null>(null);
  const editorContentRef = useRef<string>("");

  const [editorFontSize, setEditorFontSize] = useState(() => typeof window !== "undefined" ? parseInt(localStorage.getItem("hdevs_font_size") || "13") : 13);
  const [editorFontFamily, setEditorFontFamily] = useState(() => typeof window !== "undefined" ? localStorage.getItem("hdevs_font_family") || "JetBrains Mono, Monaco, Consolas" : "JetBrains Mono, Monaco, Consolas");
  const [editorFontLigatures, setEditorFontLigatures] = useState(() => typeof window !== "undefined" ? localStorage.getItem("hdevs_font_ligatures") !== "false" : true);

  const lyzrApiKey = apiKeys.find((k) => k.id === "lyzr")?.keyValue || "";
  const lyzrConnected = Boolean(lyzrApiKey.trim());

  useEffect(() => { setRegistry(loadRegistry()); }, []);

  useEffect(() => {
    const handleLoadAgent = (e: Event) => {
      const agent = (e as CustomEvent).detail;
      if (agent) {
        setBuiltAgent(agent);
        setBuildStatus("success");
        setActivePanelView("sandbox-chat");
      }
    };
    const handleClearActiveAgent = () => {
      setBuiltAgent(null);
      setBuildStatus("idle");
    };
    const handleFontSize = (e: Event) => setEditorFontSize((e as CustomEvent).detail);
    const handleFontFamily = (e: Event) => setEditorFontFamily((e as CustomEvent).detail);
    const handleFontLigatures = (e: Event) => setEditorFontLigatures((e as CustomEvent).detail);
    window.addEventListener("load-agent", handleLoadAgent);
    window.addEventListener("clear-active-agent", handleClearActiveAgent);
    window.addEventListener("editor-font-size-change", handleFontSize);
    window.addEventListener("editor-font-change", handleFontFamily);
    window.addEventListener("editor-font-ligatures-change", handleFontLigatures);
    return () => {
      window.removeEventListener("load-agent", handleLoadAgent);
      window.removeEventListener("clear-active-agent", handleClearActiveAgent);
      window.removeEventListener("editor-font-size-change", handleFontSize);
      window.removeEventListener("editor-font-change", handleFontFamily);
      window.removeEventListener("editor-font-ligatures-change", handleFontLigatures);
    };
  }, []);

  const handleGenerate = useCallback(async (content?: string) => {
    const source = content ?? editorContentRef.current ?? pythonCode;
    const err = validateAST(source);
    if (err) { setValidationError(err); setActivePanelView("terminal"); addLog(`Validation failed: ${err}`, "error"); return; }
    addLog("Build started — validating agent specification...", "info");
    setPythonCode(source);
    setBuildStatus("building");
    setValidationError(null);
    addLog("AST validation passed. Sending to Lyzr platform...", "info");
    let response;
    try {
      response = await generateAgentWithBackend(source, lyzrApiKey);
      addLog("Backend response received.", "success");
    } catch {
      setBuildStatus("error");
      const msg = "Cannot reach backend server at localhost:5000. Make sure the Express server is running.";
      setValidationError(msg);
      addLog(msg, "error");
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
      addLog(`Agent "${record.agentName}" built successfully (ID: ${record.agentId})`, "success");
      addLog(`Status: ${record.status}`, "info");
      addLog(`Provider: ${record.provider} | Model: ${record.model}`, "info");
      addLog("Build complete. You can now deploy or test your agent.", "system");
      setActivePanelView("terminal");
    } else {
      setBuildStatus("error");
      const errMsg = response?.error || "Backend error generating agent.";
      setValidationError(errMsg);
      addLog(`Build failed: ${errMsg}`, "error");
    }
  }, [pythonCode, lyzrApiKey, config, registry, addLog]);

  const handleResetCode = useCallback(() => {
    const code = generatePythonDSL(config, apiKeys);
    setPythonCode(code);
    editorContentRef.current = code;
    setValidationError(validateAST(code));
    setEditorTabs(prev => prev.map(t => t.id === activeTabId ? { ...t, content: code, dirty: false } : t));
  }, [config, apiKeys, activeTabId]);

  const handleKeysChange = useCallback((updatedKeys: ApiKeyItem[]) => {
    setApiKeys(updatedKeys);
    const code = generatePythonDSL(config, updatedKeys);
    setPythonCode(code);
    setValidationError(validateAST(code));
    editorContentRef.current = code;
    setEditorTabs(prev => prev.map(t => t.id === activeTabId ? { ...t, content: code, dirty: true } : t));
  }, [config, activeTabId]);

  const handleClearTerminal = useCallback(() => {
    setTerminalLogs([]);
  }, []);

  const handleNewAgent = useCallback(() => {
    setConfig(INITIAL_CONFIG);
    setApiKeys(DEFAULT_KEY_ITEMS);
    const code = generatePythonDSL(INITIAL_CONFIG, DEFAULT_KEY_ITEMS);
    setPythonCode(code);
    editorContentRef.current = code;
    setValidationError(validateAST(code));
    setBuildStatus("idle");
    setBuiltAgent(null);
    setTerminalLogs([]);
    const newTabId = `agent-${Date.now()}`;
    setEditorTabs([
      {
        id: newTabId,
        label: "agent.py",
        icon: <FileCodeIcon size={14} />,
        content: code,
        language: "python",
        dirty: false,
        readOnly: false,
      },
    ]);
    setActiveTabId(newTabId);
    setActivePanelView("sandbox-chat");
  }, []);

  const handleDeployAgent = useCallback(() => {
    if (builtAgent) setIsDeployOpen(true);
  }, [builtAgent]);

  const handleDeleteAgent = useCallback((agentId: string) => {
    const updated = registry.filter(r => r.agentId !== agentId);
    setRegistry(updated);
    saveRegistry(updated);
  }, [registry]);

  const handleClearHistory = useCallback(() => {
    setRegistry([]);
    saveRegistry([]);
  }, []);

  const handleOpenApiKeys = useCallback(() => {
    setActiveSidebarView("settings");
    setShowSidebar(true);
  }, []);

  const handleOpenSettings = useCallback(() => {
    setActiveSidebarView("settings");
    setShowSidebar(true);
  }, []);

  const handleTabSave = useCallback((id: string, updates?: Partial<EditorTab>) => {
    setEditorTabs(prev => prev.map(t => t.id === id ? { ...t, ...(updates || {}), dirty: false } : t));
    if (updates && 'content' in updates) {
      const code = updates.content ?? '';
      setPythonCode(code);
      editorContentRef.current = code;
      setValidationError(validateAST(code));
    }
  }, []);

  const handleResetTab = useCallback((id: string) => {
    const code = generatePythonDSL(config, apiKeys);
    setPythonCode(code);
    editorContentRef.current = code;
    setValidationError(validateAST(code));
    setEditorTabs(prev => prev.map(t => t.id === id ? { ...t, content: code, dirty: false } : t));
  }, [config, apiKeys]);

  const handleAddTab = useCallback(() => {
    const code = generatePythonDSL(config, apiKeys);
    const newTab: EditorTab = {
      id: `agent-${Date.now()}`,
      label: "agent.py",
      icon: <FileCode size={14} className="text-[var(--brand)]" />,
      content: code,
      language: "python",
      dirty: false,
    };
    setPythonCode(code);
    editorContentRef.current = code;
    setEditorTabs(prev => [...prev, newTab]);
    setActiveTabId(newTab.id);
  }, [config, apiKeys]);

  const handleTabClose = useCallback((id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setEditorTabs(prev => {
      const remaining = prev.filter(t => t.id !== id);
      if (remaining.length === 0) {
        setActiveTabId(null);
        setPythonCode("");
        editorContentRef.current = "";
        setValidationError(null);
        setBuiltAgent(null);
        setBuildStatus("idle");
      } else if (activeTabId === id) {
        const nextTab = remaining[0];
        setActiveTabId(nextTab.id);
        setPythonCode(nextTab.content);
        editorContentRef.current = nextTab.content;
      }
      return remaining;
    });
  }, [activeTabId]);

  const handleTabChange = useCallback((id: string) => {
    setActiveTabId(id);
  }, []);

  const activeTab = editorTabs.find(t => t.id === activeTabId);

  return (
    <>
      <IDELayout
        activeSidebarView={activeSidebarView}
        setActiveSidebarView={setActiveSidebarView}
        activePanelView={activePanelView}
        setActivePanelView={setActivePanelView}
        panelHeight={panelHeight}
        setPanelHeight={setPanelHeight}
        showSidebar={showSidebar}
        setShowSidebar={setShowSidebar}
        showPanel={showPanel}
        setShowPanel={setShowPanel}
        editorTabs={editorTabs}
        activeTabId={activeTabId}
        setActiveTabId={setActiveTabId}
        addTab={handleAddTab}
        closeTab={handleTabClose}
        updateTab={handleTabSave}
        resetTab={handleResetTab}
        builtAgent={builtAgent}
        apiKeys={apiKeys}
        onGenerateAgent={handleGenerate}
        onDeployAgent={handleDeployAgent}
        onOpenApiKeys={handleOpenApiKeys}
        onOpenSettings={handleOpenSettings}
        onNewAgent={handleNewAgent}
        onOpenDeployModal={handleDeployAgent}
        onChangeKeys={handleKeysChange}
        lyzrConnected={lyzrConnected}
        buildStatus={buildStatus}
        validationError={validationError}
        commandPaletteOpen={commandPaletteOpen}
        setCommandPaletteOpen={setCommandPaletteOpen}
        editorFontSize={editorFontSize}
        editorFontFamily={editorFontFamily}
        editorFontLigatures={editorFontLigatures}
        registry={registry}
        onDeleteAgent={handleDeleteAgent}
        onClearHistory={handleClearHistory}
        terminalLogs={terminalLogs}
        onClearTerminal={handleClearTerminal}
      />
      <DeploymentModal
        isOpen={isDeployOpen}
        onClose={() => setIsDeployOpen(false)}
        agentName={builtAgent?.agentName || config.agentName}
        agentId={builtAgent?.agentId}
        apiKey={lyzrApiKey}
      />
    </>
  );
}