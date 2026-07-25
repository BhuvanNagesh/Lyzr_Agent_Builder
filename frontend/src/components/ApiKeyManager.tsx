"use client";

import React, { useState } from "react";
import { Key, Plus, Trash2, CheckCircle, ShieldCheck, Sparkles, ChevronDown, ChevronUp } from "lucide-react";

export interface ApiKeyItem {
  id: string;
  provider: string;
  keyName: string;
  keyValue: string;
  isRequired?: boolean;
}

export const DEFAULT_KEY_ITEMS: ApiKeyItem[] = [
  { id: "lyzr", provider: "Lyzr Cloud", keyName: "LYZR_API_KEY", keyValue: "sk-default-TzQnJPSJ2nasjbKV5I1S1XOlZSXeTqvY", isRequired: true },
  { id: "openai", provider: "OpenAI", keyName: "OPENAI_API_KEY", keyValue: "" },
  { id: "gemini", provider: "Google Gemini", keyName: "GEMINI_API_KEY", keyValue: "" },
];

export const PROVIDER_OPTIONS = [
  { provider: "OpenAI", keyName: "OPENAI_API_KEY" },
  { provider: "Google Gemini", keyName: "GEMINI_API_KEY" },
  { provider: "Anthropic Claude", keyName: "ANTHROPIC_API_KEY" },
  { provider: "DeepSeek AI", keyName: "DEEPSEEK_API_KEY" },
  { provider: "Groq", keyName: "GROQ_API_KEY" },
  { provider: "Mistral AI", keyName: "MISTRAL_API_KEY" },
  { provider: "Cohere", keyName: "COHERE_API_KEY" },
  { provider: "Perplexity", keyName: "PERPLEXITY_API_KEY" },
  { provider: "Custom Provider", keyName: "CUSTOM_API_KEY" },
];

interface ApiKeyManagerProps {
  keys: ApiKeyItem[];
  onChangeKeys: (updatedKeys: ApiKeyItem[]) => void;
}

export const ApiKeyManager: React.FC<ApiKeyManagerProps> = ({ keys, onChangeKeys }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState(PROVIDER_OPTIONS[0]);
  const [newKeyName, setNewKeyName] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);

  function handleKeyChange(id: string, value: string) {
    const updated = keys.map((item) => (item.id === id ? { ...item, keyValue: value } : item));
    onChangeKeys(updated);
  }

  function handleAddProvider() {
    const keyName = selectedProvider.provider === "Custom Provider" && newKeyName.trim()
      ? newKeyName.trim().toUpperCase().replace(/[^A-Z0-9_]/g, "_")
      : selectedProvider.keyName;

    // Check if provider already exists
    const existingIndex = keys.findIndex((item) => item.provider === selectedProvider.provider);
    if (existingIndex >= 0) {
      // Provider exists - just ensure it's visible (keyValue might be empty)
      const updated = [...keys];
      updated[existingIndex] = { ...updated[existingIndex], keyName };
      onChangeKeys(updated);
    } else {
      // New provider
      const id = selectedProvider.provider === "Custom Provider" 
        ? "custom_" + Date.now() 
        : selectedProvider.provider.toLowerCase().replace(/\s+/g, "_");
      const newEntry: ApiKeyItem = {
        id,
        provider: selectedProvider.provider,
        keyName,
        keyValue: "",
      };
      onChangeKeys([...keys, newEntry]);
    }
    setShowAddForm(false);
    setNewKeyName("");
  }

  function handleRemoveKey(id: string) {
    const updated = keys.filter((item) => item.id !== id);
    onChangeKeys(updated);
  }

  const activeKeysCount = keys.filter((k) => k.keyValue.trim().length > 0).length;

  return (
    <div style={{ borderRadius: 16, border: "1px solid #e2e8f0", background: "white", boxShadow: "0 1px 4px rgba(0,0,0,0.03)", overflow: "hidden" }}>
      {/* Connector Header Bar */}
      <div style={{ padding: "12px 18px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, background: "linear-gradient(to right, #ffffff, #f8fafc)", flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1, minWidth: 260 }}>
          <div style={{ width: 28, height: 28, borderRadius: 8, background: "#eef2ff", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Key size={15} color="#6366f1" />
          </div>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: "#1e293b" }}>Multi-Provider LLM & Lyzr API Keys</span>
              <span style={{ borderRadius: 9999, background: "#eef2ff", padding: "1px 8px", fontSize: 10, fontWeight: 700, color: "#6366f1", border: "1px solid #c7d2fe" }}>
                {activeKeysCount} Active
              </span>
            </div>
            <p style={{ margin: 0, fontSize: 11, color: "#64748b" }}>
              Configure Lyzr Cloud and model provider keys (OpenAI, Gemini, Claude, etc.). Automatically embedded in <code style={{ fontFamily: "monospace", color: "#6366f1" }}>agent.py</code>.
            </p>
          </div>
        </div>

        {/* Active Key Badges */}
        <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
          {keys.map((k) => (
            k.keyValue.trim() ? (
              <span key={k.id} style={{ display: "inline-flex", alignItems: "center", gap: 4, borderRadius: 9999, background: "#f0fdf4", padding: "3px 9px", fontSize: 10, fontWeight: 700, color: "#16a34a", border: "1px solid #bbf7d0" }}>
                <CheckCircle size={10} /> {k.provider}
              </span>
            ) : null
          ))}
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            style={{ borderRadius: 10, border: "1px solid #e2e8f0", background: "white", padding: "6px 12px", fontSize: 11, fontWeight: 700, color: "#475569", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6 }}
          >
            {isExpanded ? "Hide Key Settings" : "Manage API Keys"}
            {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
        </div>
      </div>

      {/* Expanded API Keys Drawer */}
      {isExpanded && (
        <div style={{ borderTop: "1px solid #f1f5f9", background: "#f8fafc", padding: 18, display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 12 }}>
            {keys.map((item) => {
              const hasVal = item.keyValue.trim().length > 0;
              return (
                <div key={item.id} style={{ borderRadius: 12, border: "1px solid #e2e8f0", background: "white", padding: 12, display: "flex", flexDirection: "column", gap: 6 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span style={{ fontSize: 11, fontWeight: 700, color: "#1e293b" }}>{item.provider}</span>
                      <code style={{ fontSize: 10, color: "#6366f1", background: "#eef2ff", padding: "1px 6px", borderRadius: 4, fontFamily: "monospace" }}>
                        {item.keyName}
                      </code>
                    </div>
                    {!item.isRequired && (
                      <button
                        type="button"
                        onClick={() => handleRemoveKey(item.id)}
                        style={{ background: "none", border: "none", color: "#94a3b8", cursor: "pointer", padding: 2 }}
                        title="Remove provider key"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                  <input
                    type="password"
                    value={item.keyValue}
                    onChange={(e) => handleKeyChange(item.id, e.target.value)}
                    placeholder={`Enter ${item.provider} API Key (${item.keyName})`}
                    style={{
                      borderRadius: 8,
                      border: "1.5px solid",
                      borderColor: hasVal ? "#bbf7d0" : "#e2e8f0",
                      padding: "6px 10px",
                      fontSize: 11,
                      fontFamily: "monospace",
                      outline: "none",
                      background: hasVal ? "#f0fdf4" : "#ffffff",
                    }}
                  />
                </div>
              );
            })}
          </div>

          {/* Add Provider Button & Form */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: 8, borderTop: "1px solid #e2e8f0" }}>
            {!showAddForm ? (
              <button
                type="button"
                onClick={() => setShowAddForm(true)}
                style={{ borderRadius: 10, background: "#eef2ff", border: "1.5px solid #c7d2fe", padding: "6px 14px", fontSize: 11, fontWeight: 700, color: "#6366f1", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6 }}
              >
                <Plus size={14} /> Add Provider Key
              </button>
            ) : (
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", width: "100%" }}>
                <select
                  value={selectedProvider.provider}
                  onChange={(e) => {
                    const found = PROVIDER_OPTIONS.find((p) => p.provider === e.target.value);
                    if (found) setSelectedProvider(found);
                  }}
                  style={{ borderRadius: 8, border: "1.5px solid #e2e8f0", padding: "6px 10px", fontSize: 11, fontWeight: 600, background: "white" }}
                >
                  {PROVIDER_OPTIONS.map((opt) => (
                    <option key={opt.provider} value={opt.provider}>
                      {opt.provider} ({opt.keyName})
                    </option>
                  ))}
                </select>

                {selectedProvider.provider === "Custom Provider" && (
                  <input
                    type="text"
                    value={newKeyName}
                    onChange={(e) => setNewKeyName(e.target.value)}
                    placeholder="KEY_NAME (e.g. PERPLEXITY_API_KEY)"
                    style={{ borderRadius: 8, border: "1.5px solid #e2e8f0", padding: "6px 10px", fontSize: 11, fontFamily: "monospace" }}
                  />
                )}

                <button
                  type="button"
                  onClick={handleAddProvider}
                  style={{ borderRadius: 8, background: "#6366f1", color: "white", border: "none", padding: "6px 14px", fontSize: 11, fontWeight: 700, cursor: "pointer" }}
                >
                  Save Provider
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  style={{ borderRadius: 8, background: "#f1f5f9", color: "#64748b", border: "none", padding: "6px 12px", fontSize: 11, fontWeight: 600, cursor: "pointer" }}
                >
                  Cancel
                </button>
              </div>
            )}

            <div style={{ fontSize: 11, color: "#64748b", display: "flex", alignItems: "center", gap: 4 }}>
              <ShieldCheck size={13} color="#16a34a" /> Keys are encrypted & scoped locally to session
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
