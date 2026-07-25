"use client";

import React, { useState } from "react";
import {
  Sparkles, Search, Database, Calculator, FileText, Plus, X,
  FileSpreadsheet, MessageSquare, Wrench, Globe,
} from "lucide-react";

export interface AgentConfig {
  agentName: string;
  agentTypes: string[];
  role: string;
  goal: string;
  instructions: string;
  outputFormat: string;
  confidenceThreshold: number;
  provider: "openai" | "claude" | "gemini" | "deepseek";
  modelName: string;
  temperature: number;
  memoryEnabled: boolean;
  shortTermMemory: boolean;
  longTermMemory: boolean;
  tools: string[];
  guardrails: string[];
}

export interface Preset {
  id: string;
  label: string;
  icon: string;
  config: Partial<AgentConfig>;
}

export const PRESETS: Preset[] = [
  {
    id: "medical",
    label: "Medical Assistant",
    icon: "🏥",
    config: {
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
      tools: ["document_retriever", "pdf_parser", "qdrant_vector_db"],
      guardrails: ["prompt_injection_protection", "pii_masking"],
    },
  },
  {
    id: "support",
    label: "Customer Support Bot",
    icon: "💬",
    config: {
      agentName: "Support Desk Agent",
      agentTypes: ["tool_agent"],
      role: "You are a helpful customer support agent for HiDevs platform.",
      goal: "Assist developers with account questions, billing, and platform features.",
      instructions: "Maintain a friendly and concise tone. Use knowledge bases to search product documentation before escalating tickets.",
      outputFormat: "markdown",
      confidenceThreshold: 80,
      provider: "claude",
      modelName: "claude-3-5-sonnet",
      temperature: 0.4,
      memoryEnabled: true,
      tools: ["supabase_reader", "web_search", "slack_bot"],
      guardrails: ["pii_masking", "output_validation"],
    },
  },
  {
    id: "analyst",
    label: "Financial Analyst",
    icon: "📈",
    config: {
      agentName: "Financial Advisor Agent",
      agentTypes: ["tool_agent", "rag_agent"],
      role: "You are a financial analyst summarizing market trends and reports.",
      goal: "Analyze stock metrics, balance sheets, and quarterly reports.",
      instructions: "Provide factual financial analysis. Include disclaimers that output is not direct financial advice.",
      outputFormat: "json",
      confidenceThreshold: 85,
      provider: "openai",
      modelName: "gpt-4o",
      temperature: 0.1,
      memoryEnabled: true,
      tools: ["calculator", "excel_parser", "supabase_reader"],
      guardrails: ["output_validation"],
    },
  },
  {
    id: "reviewer",
    label: "Code Reviewer",
    icon: "💻",
    config: {
      agentName: "Senior Code Reviewer",
      agentTypes: ["simple_chat"],
      role: "You are a senior software engineer conducting strict code reviews.",
      goal: "Review pull requests for security flaws, code smells, and performance bottlenecks.",
      instructions: "Provide constructive feedback formatted in markdown. Highlight security vulnerabilities and offer concrete refactoring code blocks.",
      outputFormat: "markdown",
      confidenceThreshold: 75,
      provider: "gemini",
      modelName: "gemini-1.5-pro",
      temperature: 0.3,
      memoryEnabled: false,
      tools: [],
      guardrails: ["prompt_injection_protection"],
    },
  },
  {
    id: "custom",
    label: "Custom Agent Template",
    icon: "⚙️",
    config: {
      agentName: "Custom Domain Assistant",
      agentTypes: ["custom_agent"],
      role: "You are a specialized domain expert assistant.",
      goal: "Execute user-defined domain workflows and query data sources.",
      instructions: "1. Analyze incoming request details.\n2. Adhere to safety guidelines.\n3. Format responses clearly.",
      outputFormat: "markdown",
      confidenceThreshold: 70,
      provider: "openai",
      modelName: "gpt-4o",
      temperature: 0.5,
      memoryEnabled: true,
      tools: ["qdrant_vector_db"],
      guardrails: ["prompt_injection_protection"],
    },
  },
];

export const MODEL_OPTIONS: Record<string, string[]> = {
  openai: ["gpt-4o", "gpt-4o-mini", "o3-mini", "gpt-4-turbo"],
  claude: ["claude-3-5-sonnet", "claude-3-5-haiku", "claude-3-opus"],
  gemini: ["gemini-1.5-pro", "gemini-1.5-flash", "gemini-2.0-flash"],
  deepseek: ["deepseek-chat", "deepseek-coder", "deepseek-r1"],
};

const ARCH_TYPES = [
  { id: "simple_chat", title: "Simple Chat", desc: "Direct prompt & LLM conversational response." },
  { id: "rag_agent", title: "RAG Agent", desc: "Knowledge-augmented retrieval from documents." },
  { id: "tool_agent", title: "Tool Agent", desc: "Executes APIs, SQL queries, & external tools." },
  { id: "multi_agent", title: "Multi-Agent System", desc: "Coordinates sub-agents for complex tasks." },
  { id: "custom_agent", title: "Custom Pipeline", desc: "User-defined custom execution pipeline." },
];

const DEFAULT_TOOLS = [
  { id: "document_retriever", name: "Document Retriever (RAG)", category: "document", icon: FileText, desc: "Query vector database" },
  { id: "supabase_reader", name: "Supabase DB Reader", category: "database", icon: Database, desc: "Read approved SQL tables" },
  { id: "qdrant_vector_db", name: "Qdrant Vector Store", category: "database", icon: Database, desc: "High-density vector search" },
  { id: "web_search", name: "Web Search Engine", category: "api", icon: Search, desc: "Real-time web research API" },
  { id: "calculator", name: "Math Calculator", category: "utility", icon: Calculator, desc: "Exact numerical computation" },
  { id: "pdf_parser", name: "PDF Document Parser", category: "document", icon: FileText, desc: "Extract text from PDFs" },
  { id: "excel_parser", name: "Excel Sheet Parser", category: "document", icon: FileSpreadsheet, desc: "Parse XLSX data" },
  { id: "slack_bot", name: "Slack Messaging Bot", category: "api", icon: MessageSquare, desc: "Send Slack notifications" },
];

interface VisualBuilderProps {
  config: AgentConfig;
  onChange: (updated: AgentConfig) => void;
  onApplyPreset: (preset: Preset) => void;
}

export const VisualBuilder: React.FC<VisualBuilderProps> = ({ config, onChange, onApplyPreset }) => {
  const [toolSearch, setToolSearch] = useState("");
  const [toolTab, setToolTab] = useState("all");
  const [showAddTool, setShowAddTool] = useState(false);
  const [customToolInput, setCustomToolInput] = useState("");

  const agentTypes = config.agentTypes ?? ["simple_chat"];
  const tools = config.tools ?? [];
  const guardrails = config.guardrails ?? [];

  const customTools = tools.filter(t => !DEFAULT_TOOLS.some(d => d.id === t));

  const visibleTools = DEFAULT_TOOLS.filter(t => {
    const matchCat =
      toolTab === "all" ||
      (toolTab === "database" && (t.category === "database")) ||
      (toolTab === "document" && t.category === "document") ||
      (toolTab === "api" && (t.category === "api" || t.category === "utility"));
    const matchSearch =
      !toolSearch ||
      t.name.toLowerCase().includes(toolSearch.toLowerCase()) ||
      t.desc.toLowerCase().includes(toolSearch.toLowerCase());
    return matchCat && matchSearch;
  });

  function update(partial: Partial<AgentConfig>) {
    onChange({ ...config, ...partial });
  }

  function toggleArch(id: string) {
    const cur = agentTypes;
    const next = cur.includes(id)
      ? cur.filter(a => a !== id).length > 0 ? cur.filter(a => a !== id) : ["simple_chat"]
      : [...cur, id];
    update({ agentTypes: next });
  }

  function toggleTool(id: string) {
    const next = tools.includes(id) ? tools.filter(t => t !== id) : [...tools, id];
    update({ tools: next });
  }

  function toggleGuardrail(id: string) {
    const next = guardrails.includes(id)
      ? guardrails.filter(g => g !== id)
      : [...guardrails, id];
    update({ guardrails: next });
  }

  function addCustomTool(e: React.FormEvent) {
    e.preventDefault();
    const val = customToolInput.trim().toLowerCase().replace(/\s+/g, "_");
    if (val && !tools.includes(val)) {
      update({ tools: [...tools, val] });
    }
    setCustomToolInput("");
    setShowAddTool(false);
  }

  const injectionOn = guardrails.includes("prompt_injection_protection");

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20, padding: "20px", background: "white", borderRadius: 16, border: "1px solid #e2e8f0", boxShadow: "0 8px 24px -18px rgba(15,23,42,0.12)" }}>

      {/* ── Quick Starter Presets ────────────────────── */}
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
          <Sparkles size={14} color="#6366f1" />
          <span style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.14em", color: "#64748b" }}>Quick Starter Presets</span>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {PRESETS.map(preset => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onApplyPreset(preset)}
              style={{
                display: "inline-flex", alignItems: "center", gap: 6,
                borderRadius: 9999, background: "#f1f5f9", border: "1px solid #e2e8f0",
                padding: "6px 12px", fontSize: 12, fontWeight: 600, color: "#475569",
                cursor: "pointer", transition: "all 0.15s",
              }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "#eef2ff"; (e.currentTarget as HTMLElement).style.color = "#6366f1"; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "#f1f5f9"; (e.currentTarget as HTMLElement).style.color = "#475569"; }}
            >
              <span>{preset.icon}</span>
              <span>{preset.label}</span>
            </button>
          ))}
        </div>
      </div>

      <hr style={{ border: "none", borderTop: "1px solid #f1f5f9" }} />

      {/* ── Agent Name ──────────────────────────────── */}
      <div>
        <label style={{ display: "block", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "#475569", marginBottom: 6 }}>Agent Name</label>
        <input
          type="text"
          value={config.agentName}
          onChange={e => update({ agentName: e.target.value })}
          placeholder="e.g. Medical Report Assistant"
          style={{
            width: "100%", borderRadius: 8, border: "1.5px solid #e2e8f0", padding: "8px 14px",
            fontSize: 14, fontWeight: 600, color: "#1e293b", outline: "none", background: "white",
            boxSizing: "border-box",
          }}
          onFocus={e => (e.target.style.borderColor = "#6366f1")}
          onBlur={e => (e.target.style.borderColor = "#e2e8f0")}
        />
      </div>

      {/* ── LLM Provider + Model ─────────────────────── */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div>
          <label style={{ display: "block", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "#475569", marginBottom: 6 }}>LLM Provider</label>
          <select
            value={config.provider}
            onChange={e => {
              const p = e.target.value as AgentConfig["provider"];
              update({ provider: p, modelName: MODEL_OPTIONS[p][0] });
            }}
            style={{ width: "100%", borderRadius: 8, border: "1.5px solid #e2e8f0", padding: "8px 12px", fontSize: 13, fontWeight: 600, color: "#1e293b", outline: "none", background: "white", cursor: "pointer" }}
          >
            <option value="openai">OpenAI</option>
            <option value="claude">Anthropic Claude</option>
            <option value="gemini">Google Gemini</option>
            <option value="deepseek">DeepSeek</option>
          </select>
        </div>
        <div>
          <label style={{ display: "block", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "#475569", marginBottom: 6 }}>Model</label>
          <select
            value={config.modelName}
            onChange={e => update({ modelName: e.target.value })}
            style={{ width: "100%", borderRadius: 8, border: "1.5px solid #e2e8f0", padding: "8px 12px", fontSize: 13, fontWeight: 600, color: "#1e293b", outline: "none", background: "white", cursor: "pointer" }}
          >
            {(MODEL_OPTIONS[config.provider] ?? []).map(m => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>
      </div>

      {/* ── Temperature + Confidence Sliders ────────── */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
            <label style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "#475569" }}>Temperature</label>
            <span style={{ fontSize: 12, fontWeight: 800, color: "#6366f1" }}>{config.temperature.toFixed(2)}</span>
          </div>
          <input
            type="range" min="0" max="1" step="0.05"
            value={config.temperature}
            onChange={e => update({ temperature: parseFloat(e.target.value) })}
          />
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "#94a3b8", marginTop: 2 }}>
            <span>0 (Precise)</span><span>1 (Creative)</span>
          </div>
        </div>
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
            <label style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "#475569" }}>Confidence Cutoff</label>
            <span style={{ fontSize: 12, fontWeight: 800, color: "#6366f1" }}>{config.confidenceThreshold}%</span>
          </div>
          <input
            type="range" min="50" max="95" step="5"
            value={config.confidenceThreshold}
            onChange={e => update({ confidenceThreshold: parseInt(e.target.value) })}
          />
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "#94a3b8", marginTop: 2 }}>
            <span>50%</span><span>95%</span>
          </div>
        </div>
      </div>

      {/* ── Agent Architecture Multi-Select ─────────── */}
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <label style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "#475569" }}>Agent Architecture (Multi-Select)</label>
          <span style={{ fontSize: 10, fontWeight: 700, color: "#6366f1", background: "#eef2ff", padding: "2px 8px", borderRadius: 9999 }}>
            {agentTypes.length} selected
          </span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          {ARCH_TYPES.map(type => {
            const selected = agentTypes.includes(type.id);
            return (
              <div
                key={type.id}
                className="arch-card"
                data-selected={selected ? "true" : "false"}
                onClick={() => toggleArch(type.id)}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: "#1e293b" }}>{type.title}</span>
                  {selected && <div className="arch-badge">✓</div>}
                </div>
                <p style={{ fontSize: 11, color: "#64748b", marginTop: 4, marginBottom: 0 }}>{type.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Role / Persona ───────────────────────────── */}
      <div>
        <label style={{ display: "block", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "#475569", marginBottom: 6 }}>Agent Role / Persona</label>
        <input
          type="text"
          value={config.role}
          onChange={e => update({ role: e.target.value })}
          style={{ width: "100%", borderRadius: 8, border: "1.5px solid #e2e8f0", padding: "8px 12px", fontSize: 13, color: "#1e293b", outline: "none", background: "white", boxSizing: "border-box" }}
          onFocus={e => (e.target.style.borderColor = "#6366f1")}
          onBlur={e => (e.target.style.borderColor = "#e2e8f0")}
        />
      </div>

      {/* ── System Instructions ──────────────────────── */}
      <div>
        <label style={{ display: "block", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "#475569", marginBottom: 6 }}>System Instructions & Constraints</label>
        <textarea
          rows={3}
          value={config.instructions}
          onChange={e => update({ instructions: e.target.value })}
          style={{ width: "100%", borderRadius: 8, border: "1.5px solid #e2e8f0", padding: "10px 12px", fontSize: 12, color: "#1e293b", outline: "none", background: "white", fontFamily: "monospace", resize: "vertical", boxSizing: "border-box", lineHeight: 1.6 }}
          onFocus={e => (e.target.style.borderColor = "#6366f1")}
          onBlur={e => (e.target.style.borderColor = "#e2e8f0")}
        />
      </div>

      {/* ── Output Format ────────────────────────────── */}
      <div>
        <label style={{ display: "block", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "#475569", marginBottom: 6 }}>Output Formatting Rule</label>
        <select
          value={config.outputFormat}
          onChange={e => update({ outputFormat: e.target.value })}
          style={{ width: "100%", borderRadius: 8, border: "1.5px solid #e2e8f0", padding: "8px 12px", fontSize: 13, fontWeight: 600, color: "#1e293b", outline: "none", background: "white", cursor: "pointer" }}
        >
          <option value="markdown">Markdown Documents & Code Blocks</option>
          <option value="json">Structured JSON Schema</option>
          <option value="text">Plain Concise Text</option>
          <option value="bullets">Structured Bulleted Lists</option>
          <option value="yaml">YAML Format</option>
        </select>
      </div>

      {/* ── Tools & Connections ─────────────────────── */}
      <div style={{ borderRadius: 12, border: "1px solid #e2e8f0", background: "#f8fafc", padding: 16, display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Wrench size={14} color="#6366f1" />
            <span style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "#1e293b" }}>Tools & Connections</span>
          </div>
          <span style={{ fontSize: 10, fontWeight: 700, background: "white", border: "1px solid #e2e8f0", padding: "2px 10px", borderRadius: 9999, color: "#475569" }}>
            {tools.length} enabled
          </span>
        </div>

        {/* Search + Add */}
        <div style={{ display: "flex", gap: 8 }}>
          <div style={{ position: "relative", flex: 1 }}>
            <Search size={13} color="#94a3b8" style={{ position: "absolute", left: 10, top: 9 }} />
            <input
              type="text"
              value={toolSearch}
              onChange={e => setToolSearch(e.target.value)}
              placeholder="Search tools..."
              style={{ width: "100%", paddingLeft: 30, paddingRight: 10, paddingTop: 7, paddingBottom: 7, borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 12, outline: "none", background: "white", boxSizing: "border-box" }}
            />
          </div>
          <button
            type="button"
            onClick={() => setShowAddTool(v => !v)}
            style={{ display: "inline-flex", alignItems: "center", gap: 4, borderRadius: 8, background: "#6366f1", color: "white", border: "none", padding: "7px 12px", fontSize: 12, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap" }}
          >
            <Plus size={13} />
            Add
          </button>
        </div>

        {/* Add Custom Tool Form */}
        {showAddTool && (
          <form onSubmit={addCustomTool} style={{ borderRadius: 10, border: "1px solid #a5b4fc", background: "#eef2ff", padding: 12, display: "flex", flexDirection: "column", gap: 8 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: "#4338ca" }}>Register Custom Connection</span>
            <div style={{ display: "flex", gap: 8 }}>
              <input
                type="text"
                required
                value={customToolInput}
                onChange={e => setCustomToolInput(e.target.value)}
                placeholder="e.g. Pinecone, Stripe API, Redis"
                style={{ flex: 1, borderRadius: 8, border: "1px solid #e2e8f0", padding: "6px 10px", fontSize: 12, outline: "none", background: "white" }}
              />
              <button type="submit" style={{ borderRadius: 8, background: "#6366f1", color: "white", border: "none", padding: "6px 12px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>Save</button>
              <button type="button" onClick={() => setShowAddTool(false)} style={{ borderRadius: 8, border: "1px solid #e2e8f0", background: "white", padding: "6px 10px", fontSize: 12, cursor: "pointer" }}>Cancel</button>
            </div>
          </form>
        )}

        {/* Category Filter Tabs */}
        <div style={{ display: "flex", gap: 4, borderBottom: "1px solid #e2e8f0", paddingBottom: 8, overflowX: "auto" }}>
          {[
            { id: "all", label: "All" },
            { id: "database", label: "Databases" },
            { id: "document", label: "Documents" },
            { id: "api", label: "APIs & Web" },
            { id: "custom", label: `Custom (${customTools.length})` },
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              className="filter-tab"
              data-active={toolTab === tab.id ? "true" : "false"}
              onClick={() => setToolTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tool Cards Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, maxHeight: 220, overflowY: "auto", paddingRight: 2 }}>
          {toolTab !== "custom" && visibleTools.map(tool => {
            const checked = tools.includes(tool.id);
            const IconComp = tool.icon;
            return (
              <div
                key={tool.id}
                className="tool-card"
                data-checked={checked ? "true" : "false"}
                onClick={() => toggleTool(tool.id)}
              >
                <input type="checkbox" checked={checked} onChange={() => {}} />
                <IconComp size={15} style={{ flexShrink: 0 }} />
                <div style={{ minWidth: 0 }}>
                  <p style={{ margin: 0, fontSize: 12, fontWeight: 600, color: "#1e293b", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{tool.name}</p>
                  <p style={{ margin: 0, fontSize: 10, color: "#64748b" }}>{tool.desc}</p>
                </div>
              </div>
            );
          })}

          {(toolTab === "all" || toolTab === "custom") && customTools.map(cid => (
            <div key={cid} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, padding: 10, borderRadius: 8, border: "1.5px solid #a5b4fc", background: "#eef2ff" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flex: 1, cursor: "pointer", minWidth: 0 }} onClick={() => toggleTool(cid)}>
                <input type="checkbox" checked={tools.includes(cid)} onChange={() => {}} />
                <Globe size={14} color="#6366f1" style={{ flexShrink: 0 }} />
                <div style={{ minWidth: 0 }}>
                  <p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: "#1e293b", textOverflow: "ellipsis", overflow: "hidden", whiteSpace: "nowrap" }}>{cid.replace(/_/g, " ").toUpperCase()}</p>
                  <p style={{ margin: 0, fontSize: 10, color: "#64748b" }}>Custom Connection</p>
                </div>
              </div>
              <button type="button" onClick={() => update({ tools: tools.filter(t => t !== cid) })} style={{ background: "none", border: "none", cursor: "pointer", color: "#94a3b8", padding: 2 }}>
                <X size={13} />
              </button>
            </div>
          ))}

          {visibleTools.length === 0 && toolTab !== "custom" && (
            <p style={{ gridColumn: "1/-1", textAlign: "center", fontSize: 12, color: "#94a3b8", padding: 16 }}>
              No tools match your search.
            </p>
          )}
        </div>
      </div>

      {/* ── Memory + Guardrail Toggles ────────────── */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        {/* Memory Toggle */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: 12, borderRadius: 12, border: "1px solid #e2e8f0", background: "#f8fafc" }}>
          <div>
            <span style={{ fontSize: 12, fontWeight: 700, color: "#1e293b", display: "block" }}>Memory Enabled</span>
            <span style={{ fontSize: 10, color: "#64748b" }}>Retains session history</span>
          </div>
          <button
            type="button"
            className="toggle-track"
            data-on={config.memoryEnabled ? "true" : "false"}
            onClick={() => update({ memoryEnabled: !config.memoryEnabled })}
          >
            <span className="toggle-thumb" />
          </button>
        </div>

        {/* Injection Shield Toggle */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: 12, borderRadius: 12, border: "1px solid #e2e8f0", background: "#f8fafc" }}>
          <div>
            <span style={{ fontSize: 12, fontWeight: 700, color: "#1e293b", display: "block" }}>Injection Shield</span>
            <span style={{ fontSize: 10, color: "#64748b" }}>Blocks adversarial inputs</span>
          </div>
          <button
            type="button"
            className="toggle-track"
            data-on={injectionOn ? "true" : "false"}
            onClick={() => toggleGuardrail("prompt_injection_protection")}
          >
            <span className="toggle-thumb" />
          </button>
        </div>
      </div>
    </div>
  );
};
