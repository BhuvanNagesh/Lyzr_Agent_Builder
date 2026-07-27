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

  const labelStyle: React.CSSProperties = {
    display: "block",
    fontSize: 10,
    fontWeight: 600,
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    color: "var(--text-muted)",
    marginBottom: 6,
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    borderRadius: "var(--radius-sm)",
    border: "1.5px solid var(--border-subtle)",
    padding: "8px 12px",
    fontSize: 13,
    fontWeight: 500,
    color: "var(--text-primary)",
    outline: "none",
    background: "var(--bg-surface)",
    boxSizing: "border-box",
  };

  return (
    <div
      className="flex flex-col gap-5"
      style={{
        padding: "var(--space-5)",
        background: "var(--bg-surface)",
        borderRadius: "var(--radius-lg)",
        border: "1px solid var(--border-subtle)",
        boxShadow: "var(--shadow-md)",
      }}
    >
      <div className="flex items-center gap-1.5 mb-1">
        <Sparkles size={13} style={{ color: "var(--brand)" }} />
        <span style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.12em", color: "var(--text-muted)" }}>Quick Starter Presets</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {PRESETS.map(preset => (
          <button
            key={preset.id}
            type="button"
            onClick={() => onApplyPreset(preset)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 cursor-pointer transition-all duration-150"
            style={{
              borderRadius: "var(--radius-full)",
              background: "var(--bg-tertiary)",
              border: "1px solid var(--border-subtle)",
              color: "var(--text-secondary)",
            }}
            onMouseEnter={e => { e.currentTarget.style.background = "var(--accent-light)"; e.currentTarget.style.color = "var(--brand)"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "var(--bg-tertiary)"; e.currentTarget.style.color = "var(--text-secondary)"; }}
          >
            <span>{preset.icon}</span>
            <span>{preset.label}</span>
          </button>
        ))}
      </div>

      <hr style={{ border: "none", borderTop: "1px solid var(--border-subtle)", margin: 0 }} />

      <div>
        <label style={labelStyle}>Agent Name</label>
        <input
          type="text"
          value={config.agentName}
          onChange={e => update({ agentName: e.target.value })}
          placeholder="e.g. Medical Report Assistant"
          style={inputStyle}
          onFocus={e => (e.target.style.borderColor = "var(--brand)")}
          onBlur={e => (e.target.style.borderColor = "var(--border-subtle)")}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label style={labelStyle}>LLM Provider</label>
          <select
            value={config.provider}
            onChange={e => {
              const p = e.target.value as AgentConfig["provider"];
              update({ provider: p, modelName: MODEL_OPTIONS[p][0] });
            }}
            style={{ ...inputStyle, cursor: "pointer" }}
          >
            <option value="openai">OpenAI</option>
            <option value="claude">Anthropic Claude</option>
            <option value="gemini">Google Gemini</option>
            <option value="deepseek">DeepSeek</option>
          </select>
        </div>
        <div>
          <label style={labelStyle}>Model</label>
          <select
            value={config.modelName}
            onChange={e => update({ modelName: e.target.value })}
            style={{ ...inputStyle, cursor: "pointer" }}
          >
            {(MODEL_OPTIONS[config.provider] ?? []).map(m => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <SliderField
          label="Temperature"
          value={config.temperature}
          min={0} max={1} step={0.05}
          onChange={v => update({ temperature: v })}
          leftLabel="0 (Precise)"
          rightLabel="1 (Creative)"
          format={v => v.toFixed(2)}
        />
        <SliderField
          label="Confidence Cutoff"
          value={config.confidenceThreshold}
          min={50} max={95} step={5}
          onChange={v => update({ confidenceThreshold: v })}
          leftLabel="50%"
          rightLabel="95%"
          format={v => `${v}%`}
        />
      </div>

      <div>
        <div className="flex items-center justify-between mb-2.5">
          <label style={labelStyle}>Agent Architecture (Multi-Select)</label>
          <span className="text-[10px] font-semibold px-2 py-0.5" style={{ borderRadius: "var(--radius-full)", background: "var(--accent-light)", color: "var(--brand)" }}>
            {agentTypes.length} selected
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {ARCH_TYPES.map(type => {
            const selected = agentTypes.includes(type.id);
            return (
              <div
                key={type.id}
                onClick={() => toggleArch(type.id)}
                className="cursor-pointer transition-all duration-150 px-3 py-2.5"
                style={{
                  borderRadius: "var(--radius-md)",
                  border: `1.5px solid ${selected ? "var(--brand)" : "var(--border-subtle)"}`,
                  background: selected ? "var(--accent-light)" : "var(--bg-primary)",
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold" style={{ color: selected ? "var(--brand)" : "var(--text-primary)" }}>{type.title}</span>
                  {selected && (
                    <span className="w-4 h-4 rounded-full flex items-center justify-center text-[9px]" style={{ background: "var(--brand)", color: "#fff" }}>✓</span>
                  )}
                </div>
                <p className="text-[11px] mt-1 m-0" style={{ color: "var(--text-muted)" }}>{type.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <label style={labelStyle}>Agent Role / Persona</label>
        <input
          type="text"
          value={config.role}
          onChange={e => update({ role: e.target.value })}
          style={inputStyle}
          onFocus={e => (e.currentTarget.style.borderColor = "var(--brand)")}
          onBlur={e => (e.currentTarget.style.borderColor = "var(--border-subtle)")}
        />
      </div>

      <div>
        <label style={labelStyle}>System Instructions & Constraints</label>
        <textarea
          rows={3}
          value={config.instructions}
          onChange={e => update({ instructions: e.target.value })}
          style={{ ...inputStyle, fontFamily: "var(--font-mono)", fontSize: 12, resize: "vertical", lineHeight: 1.6, padding: "10px 12px" }}
          onFocus={e => (e.currentTarget.style.borderColor = "var(--brand)")}
          onBlur={e => (e.currentTarget.style.borderColor = "var(--border-subtle)")}
        />
      </div>

      <div>
        <label style={labelStyle}>Output Formatting Rule</label>
        <select
          value={config.outputFormat}
          onChange={e => update({ outputFormat: e.target.value })}
          style={{ ...inputStyle, cursor: "pointer" }}
        >
          <option value="markdown">Markdown Documents & Code Blocks</option>
          <option value="json">Structured JSON Schema</option>
          <option value="text">Plain Concise Text</option>
          <option value="bullets">Structured Bulleted Lists</option>
          <option value="yaml">YAML Format</option>
        </select>
      </div>

      <div className="flex flex-col gap-3 px-4 py-4" style={{ borderRadius: "var(--radius-md)", border: "1px solid var(--border-subtle)", background: "var(--bg-primary)" }}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Wrench size={13} style={{ color: "var(--brand)" }} />
            <span style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--text-primary)" }}>Tools & Connections</span>
          </div>
          <span className="text-[10px] font-semibold px-2.5 py-0.5" style={{ borderRadius: "var(--radius-full)", background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", color: "var(--text-secondary)" }}>
            {tools.length} enabled
          </span>
        </div>

        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search size={12} style={{ color: "var(--text-muted)", position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)" }} />
            <input
              type="text"
              value={toolSearch}
              onChange={e => setToolSearch(e.target.value)}
              placeholder="Search tools..."
              style={{
                width: "100%", paddingLeft: 28, paddingRight: 10, paddingTop: 7, paddingBottom: 7,
                borderRadius: "var(--radius-sm)", border: "1px solid var(--border-subtle)",
                fontSize: 12, outline: "none", background: "var(--bg-surface)", color: "var(--text-primary)", boxSizing: "border-box",
              }}
            />
          </div>
          <button
            type="button"
            onClick={() => setShowAddTool(v => !v)}
            className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 cursor-pointer"
            style={{ borderRadius: "var(--radius-sm)", background: "var(--brand)", color: "#fff", border: "none", whiteSpace: "nowrap" }}
          >
            <Plus size={12} /> Add
          </button>
        </div>

        {showAddTool && (
          <form onSubmit={addCustomTool} className="flex flex-col gap-2 px-3 py-3" style={{ borderRadius: "var(--radius-md)", border: "1px solid var(--brand)", background: "var(--accent-light)" }}>
            <span className="text-xs font-semibold" style={{ color: "var(--brand)" }}>Register Custom Connection</span>
            <div className="flex gap-2">
              <input
                type="text"
                required
                value={customToolInput}
                onChange={e => setCustomToolInput(e.target.value)}
                placeholder="e.g. Pinecone, Stripe API, Redis"
                className="flex-1 text-xs outline-none"
                style={{ borderRadius: "var(--radius-sm)", border: "1px solid var(--border-subtle)", padding: "6px 10px", background: "var(--bg-surface)", color: "var(--text-primary)" }}
              />
              <button type="submit" className="text-xs font-semibold px-3 py-1.5 cursor-pointer" style={{ borderRadius: "var(--radius-sm)", background: "var(--brand)", color: "#fff", border: "none" }}>Save</button>
              <button type="button" onClick={() => setShowAddTool(false)} className="text-xs px-3 py-1.5 cursor-pointer" style={{ borderRadius: "var(--radius-sm)", border: "1px solid var(--border-subtle)", background: "var(--bg-surface)", color: "var(--text-secondary)" }}>Cancel</button>
            </div>
          </form>
        )}

        <div className="flex gap-1.5 pb-2 overflow-x-auto" style={{ borderBottom: "1px solid var(--border-subtle)" }}>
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
              onClick={() => setToolTab(tab.id)}
              className="text-[10px] font-semibold px-2.5 py-1 cursor-pointer transition-all duration-150"
              style={{
                borderRadius: "var(--radius-sm)",
                border: "none",
                background: toolTab === tab.id ? "var(--brand)" : "transparent",
                color: toolTab === tab.id ? "#fff" : "var(--text-muted)",
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2" style={{ maxHeight: 220, overflowY: "auto", paddingRight: 2 }}>
          {toolTab !== "custom" && visibleTools.map(tool => {
            const checked = tools.includes(tool.id);
            const IconComp = tool.icon;
            return (
              <div
                key={tool.id}
                onClick={() => toggleTool(tool.id)}
                className="flex items-center gap-2 cursor-pointer transition-all duration-150"
                style={{
                  borderRadius: "var(--radius-md)",
                  border: `1.5px solid ${checked ? "var(--brand)" : "var(--border-subtle)"}`,
                  background: checked ? "var(--accent-light)" : "var(--bg-surface)",
                  padding: "8px 10px",
                }}
              >
                <input type="checkbox" checked={checked} onChange={() => {}} className="sr-only" />
                <IconComp size={14} style={{ flexShrink: 0, color: checked ? "var(--brand)" : "var(--text-muted)" }} />
                <div className="min-w-0">
                  <p className="text-xs font-semibold truncate m-0" style={{ color: "var(--text-primary)" }}>{tool.name}</p>
                  <p className="text-[10px] truncate m-0 mt-0.5" style={{ color: "var(--text-muted)" }}>{tool.desc}</p>
                </div>
              </div>
            );
          })}

          {(toolTab === "all" || toolTab === "custom") && customTools.map(cid => (
            <div
              key={cid}
              className="flex items-center gap-2"
              style={{
                borderRadius: "var(--radius-md)",
                border: "1.5px solid var(--brand)",
                background: "var(--accent-light)",
                padding: "8px 10px",
              }}
            >
              <div className="flex items-center gap-2 flex-1 min-w-0 cursor-pointer" onClick={() => toggleTool(cid)}>
                <input type="checkbox" checked={tools.includes(cid)} onChange={() => {}} className="sr-only" />
                <Globe size={13} style={{ color: "var(--brand)", flexShrink: 0 }} />
                <div className="min-w-0">
                  <p className="text-[11px] font-bold truncate m-0" style={{ color: "var(--text-primary)" }}>{cid.replace(/_/g, " ").toUpperCase()}</p>
                  <p className="text-[10px] m-0" style={{ color: "var(--text-muted)" }}>Custom Connection</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => update({ tools: tools.filter(t => t !== cid) })}
                className="border-none cursor-pointer flex-shrink-0"
                style={{ background: "none", color: "var(--text-muted)", padding: 2 }}
              >
                <X size={12} />
              </button>
            </div>
          ))}

          {visibleTools.length === 0 && toolTab !== "custom" && (
            <p className="text-xs text-center py-4" style={{ gridColumn: "1/-1", color: "var(--text-muted)" }}>
              No tools match your search.
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="flex items-center justify-between px-3 py-3" style={{ borderRadius: "var(--radius-md)", border: "1px solid var(--border-subtle)", background: "var(--bg-primary)" }}>
          <div>
            <span className="text-xs font-semibold block" style={{ color: "var(--text-primary)" }}>Memory Enabled</span>
            <span className="text-[10px]" style={{ color: "var(--text-muted)" }}>Retains session history</span>
          </div>
          <div className="toggle-track" data-on={config.memoryEnabled} onClick={() => update({ memoryEnabled: !config.memoryEnabled })}>
            <span className="toggle-thumb" />
          </div>
        </div>

        <div className="flex items-center justify-between px-3 py-3" style={{ borderRadius: "var(--radius-md)", border: "1px solid var(--border-subtle)", background: "var(--bg-primary)" }}>
          <div>
            <span className="text-xs font-semibold block" style={{ color: "var(--text-primary)" }}>Injection Shield</span>
            <span className="text-[10px]" style={{ color: "var(--text-muted)" }}>Blocks adversarial inputs</span>
          </div>
          <div className="toggle-track" data-on={injectionOn} onClick={() => toggleGuardrail("prompt_injection_protection")}>
            <span className="toggle-thumb" />
          </div>
        </div>
      </div>
    </div>
  );
};

function SliderField({
  label, value, min, max, step, onChange, leftLabel, rightLabel, format,
}: {
  label: string; value: number; min: number; max: number; step: number;
  onChange: (v: number) => void; leftLabel: string; rightLabel: string; format: (v: number) => string;
}) {
  return (
    <div>
      <div className="flex justify-between items-center mb-1.5">
        <span style={{ fontSize: 10, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--text-muted)" }}>{label}</span>
        <span className="text-xs font-bold" style={{ color: "var(--brand)" }}>{format(value)}</span>
      </div>
      <input
        type="range" min={min} max={max} step={step}
        value={value}
        onChange={e => onChange(parseFloat(e.target.value))}
        style={{ width: "100%" }}
      />
      <div className="flex justify-between text-[10px] mt-0.5" style={{ color: "var(--text-muted)" }}>
        <span>{leftLabel}</span>
        <span>{rightLabel}</span>
      </div>
    </div>
  );
}
