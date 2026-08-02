"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { IDELayout } from "@/components/ide/IDELayout";
import { DeploymentModal } from "@/components/DeploymentModal";
import { TerminalPanel, LogEntry } from "@/components/TerminalPanel";
import { generateAgentWithBackend, validateDSLWithBackend } from "@/utils/apiClient";
import { ApiKeyItem, DEFAULT_KEY_ITEMS } from "@/components/ApiKeyManager";
import { AgentRecord } from "@/components/AgentRegistry";
import { AgentWizard } from "@/components/wizard/AgentWizard";
import { Bot, Terminal, Rocket, Settings, Key, ChevronRight, ChevronDown, Trash2, RefreshCw, FileCode } from "lucide-react";
import { ProjectCreateDialog } from "@/components/wizard/ProjectCreateDialog";
import type { AgentProject } from "@/lib/wizard/types";
import { ErrorBoundary } from "@/components/ErrorBoundary";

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
  const [apiKeys, setApiKeys] = useState<ApiKeyItem[]>(DEFAULT_KEY_ITEMS);
  const [pythonCode, setPythonCode] = useState<string>("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [buildStatus, setBuildStatus] = useState<"idle" | "building" | "success" | "error">("idle");
  const [builtAgent, setBuiltAgent] = useState<{
    agentId: string; agentName: string; role: string; status: string; config: any;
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
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [inlineWizardProject, setInlineWizardProject] = useState<AgentProject | null>(null);
  const [activePanelView, setActivePanelView] = useState<string>("terminal");
  const [panelHeight, setPanelHeight] = useState(800);
  const [showSidebar, setShowSidebar] = useState(false);
  const [showPanel, setShowPanel] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [showWizard, setShowWizard] = useState(false);
  const showWizardRef = useRef(showWizard);
  showWizardRef.current = showWizard;
  const [wizardMountKey, setWizardMountKey] = useState(0);
  const [wizardProjectId, setWizardProjectId] = useState<string | null>(null);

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

  const validateWithBackend = async (code: string): Promise<string | null> => {
    try {
      const res = await fetch("https://lyzr-agent-builder.onrender.com/api/validate-dsl", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = await res.json();
      if (!data.valid) return data.error || "Validation failed";
      return null;
    } catch {
      return "Cannot reach backend server at lyzr-agent-builder.onrender.com. Make sure the backend is running.";
    }
  };

  const handleGenerate = useCallback(async (content?: string) => {
    const source = content ?? editorContentRef.current ?? pythonCode;
    const err = await validateWithBackend(source);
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
      const msg = "Cannot reach backend server at lyzr-agent-builder.onrender.com. Make sure the backend is running.";
      setValidationError(msg);
      addLog(msg, "error");
      return;
    }
    if (response?.success) {
      setBuildStatus("success");
      const record: AgentRecord = {
        agentId: response.agentId,
        agentName: response.agentName || "Custom Agent",
        role: response.agentRole || "",
        status: response.status || "Active & Ready",
        provider: response.agentProvider || "",
        model: response.agentModel || "",
        createdAt: new Date().toISOString(),
        config: {
          agentName: response.agentName || "Custom Agent",
          agentTypes: [],
          role: response.agentRole || "",
          goal: "",
          instructions: "",
          outputFormat: "markdown",
          confidenceThreshold: 70,
          provider: response.agentProvider || "",
          modelName: response.agentModel || "",
          temperature: 0.7,
          memoryEnabled: false,
          shortTermMemory: false,
          longTermMemory: false,
          tools: [],
          guardrails: [],
        },
      };
      setBuiltAgent(record);
      setRegistry(prev => {
        const updated = [record, ...prev.filter((r) => r.agentId !== record.agentId)];
        saveRegistry(updated);
        return updated;
      });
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
  }, [pythonCode, lyzrApiKey, addLog]);

  const handleKeysChange = useCallback((updatedKeys: ApiKeyItem[]) => {
    setApiKeys(updatedKeys);
  }, []);

  const handleClearTerminal = useCallback(() => {
    setTerminalLogs([]);
  }, []);

  const handleNewAgent = useCallback(() => {
    setPythonCode("");
    editorContentRef.current = "";
    setValidationError(null);
    setBuildStatus("idle");
    setBuiltAgent(null);
    setTerminalLogs([]);
    const newTabId = `agent-${Date.now()}`;
    setEditorTabs([
      {
        id: newTabId,
        label: "agent.py",
        icon: <FileCode size={14} />,
        content: "",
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
    setRegistry(prev => {
      const updated = prev.filter(r => r.agentId !== agentId);
      saveRegistry(updated);
      return updated;
    });
  }, []);

  const handleClearHistory = useCallback(() => {
    setRegistry([]);
    saveRegistry([]);
  }, []);

  const handleCreateProject = useCallback(() => {
    setShowCreateDialog(true);
  }, []);

  const handleProjectCreated = useCallback((project: AgentProject) => {
    console.log('[Page] Project created:', project.id);
    setInlineWizardProject(project);
    setShowSidebar(false);
    setShowPanel(false);
  }, []);

  const handleInlineWizardClose = useCallback(() => {
    setInlineWizardProject(null);
  }, []);

  const handleInlineWizardComplete = useCallback((code: string) => {
    setInlineWizardProject(null);
    setPythonCode(code);
    editorContentRef.current = code;
    const existingTab = editorTabs.find(t => t.label === "agent.py" && !t.readOnly);
    if (existingTab) {
      setEditorTabs(prev => prev.map(t => t.id === existingTab.id ? { ...t, content: code, dirty: false } : t));
      setActiveTabId(existingTab.id);
    } else {
      const newTab: EditorTab = {
        id: `agent-${Date.now()}`,
        label: "agent.py",
        icon: <FileCode size={14} className="text-[var(--brand)]" />,
        content: code,
        language: "python",
        dirty: false,
        readOnly: false,
      };
      setEditorTabs(prev => [...prev, newTab]);
      setActiveTabId(newTab.id);
    }
    setActivePanelView("sandbox-chat");
  }, [editorTabs]);

  const handleOpenWizard = useCallback(() => {
    console.log('[Page] handleOpenWizard called');
    setWizardProjectId(null);
    setWizardMountKey(k => k + 1);
    setShowWizard(true);
  }, []);

  const handleWizardClose = useCallback(() => {
    console.log('[Page] handleWizardClose called, current showWizard:', showWizardRef.current);
    setShowWizard(false);
    setWizardProjectId(null);
  }, []);

  const handleWizardCodeGenerated = useCallback(async (code: string) => {
    setPythonCode(code);
    editorContentRef.current = code;
    const err = await validateWithBackend(code);
    setValidationError(err);
    const existingTab = editorTabs.find(t => t.label === "agent.py" && !t.readOnly);
    if (existingTab) {
      setEditorTabs(prev => prev.map(t => t.id === existingTab.id ? { ...t, content: code, dirty: true } : t));
      setActiveTabId(existingTab.id);
    } else {
      const newTab: EditorTab = {
        id: `agent-${Date.now()}`,
        label: "agent.py",
        icon: <FileCode size={14} className="text-[var(--brand)]" />,
        content: code,
        language: "python",
        dirty: false,
        readOnly: false,
      };
      setEditorTabs(prev => [...prev, newTab]);
      setActiveTabId(newTab.id);
    }
    setActivePanelView("sandbox-chat");
  }, [editorTabs]);

  const handleOpenApiKeys = useCallback(() => {
    setActiveSidebarView("settings");
    setShowSidebar(true);
  }, []);

  const handleOpenSettings = useCallback(() => {
    setActiveSidebarView("settings");
    setShowSidebar(true);
  }, []);

  const handleTabSave = useCallback(async (id: string, updates?: Partial<EditorTab>) => {
    setEditorTabs(prev => prev.map(t => t.id === id ? { ...t, ...(updates || {}), dirty: false } : t));
    if (updates && 'content' in updates) {
      const code = updates.content ?? '';
      setPythonCode(code);
      editorContentRef.current = code;
      const err = await validateWithBackend(code);
      setValidationError(err);
    }
  }, []);

  const handleResetTab = useCallback((id: string) => {
    setEditorTabs(prev => prev.map(t => t.id === id ? { ...t, content: "", dirty: false } : t));
    setPythonCode("");
    editorContentRef.current = "";
    setValidationError(null);
  }, []);

  const handleAddTab = useCallback(() => {
    const newTab: EditorTab = {
      id: `agent-${Date.now()}`,
      label: "agent.py",
      icon: <FileCode size={14} className="text-[var(--brand)]" />,
      content: "",
      language: "python",
      dirty: false,
    };
    setPythonCode("");
    editorContentRef.current = "";
    setEditorTabs(prev => [...prev, newTab]);
    setActiveTabId(newTab.id);
  }, []);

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
      <ErrorBoundary>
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
        onCreateProject={handleCreateProject}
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
        onOpenWizard={handleCreateProject}
        inlineWizardProject={inlineWizardProject}
        onInlineWizardClose={handleInlineWizardClose}
        onInlineWizardComplete={handleInlineWizardComplete}
      />
      </ErrorBoundary>
      <DeploymentModal
        isOpen={isDeployOpen}
        onClose={() => setIsDeployOpen(false)}
        agentName={builtAgent?.agentName || "Custom Agent"}
        agentId={builtAgent?.agentId}
        apiKey={lyzrApiKey}
      />
      <ProjectCreateDialog
        isOpen={showCreateDialog}
        onClose={() => setShowCreateDialog(false)}
        onProjectCreated={handleProjectCreated}
      />
      <AgentWizard
        key={wizardMountKey}
        isOpen={showWizard}
        onClose={handleWizardClose}
        onCodeGenerated={handleWizardCodeGenerated}
        initialProjectId={wizardProjectId || undefined}
        apiKeys={apiKeys}
      />
    </>
  );
}