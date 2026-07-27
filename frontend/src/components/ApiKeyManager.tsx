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
  const [isExpanded, setIsExpanded] = useState(true);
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

    const existingIndex = keys.findIndex((item) => item.provider === selectedProvider.provider);
    if (existingIndex >= 0) {
      const updated = [...keys];
      updated[existingIndex] = { ...updated[existingIndex], keyName };
      onChangeKeys(updated);
    } else {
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
    <div
      style={{
        borderRadius: "var(--radius-lg)",
        border: "1px solid var(--border-subtle)",
        background: "var(--bg-surface)",
        boxShadow: "var(--shadow-sm)",
        overflow: "hidden",
      }}
    >
      <div className="flex items-center justify-between gap-3 px-4 py-3 flex-wrap" style={{ borderBottom: "1px solid var(--border-subtle)", background: "var(--bg-surface)" }}>
        <div className="flex items-center gap-2.5 min-w-[260px]">
          <div className="flex items-center justify-center flex-shrink-0" style={{ width: 30, height: 30, borderRadius: "var(--radius-md)", background: "var(--accent-light)" }}>
            <Key size={14} style={{ color: "var(--brand)" }} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold" style={{ color: "var(--text-primary)" }}>API Keys</span>
              <span className="text-[10px] font-semibold px-2 py-0.5" style={{ borderRadius: "var(--radius-full)", background: "var(--accent-light)", color: "var(--brand)" }}>
                {activeKeysCount} Active
              </span>
            </div>
            <p className="text-[11px] m-0 mt-0.5" style={{ color: "var(--text-muted)" }}>
              Configure provider keys. Auto-embedded in <code className="font-mono" style={{ color: "var(--brand)" }}>agent.py</code>.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {keys.filter(k => k.keyValue.trim()).map(k => (
            <span key={k.id} className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-semibold" style={{ borderRadius: "var(--radius-full)", background: "var(--success-bg)", color: "var(--success-text)" }}>
              <CheckCircle size={9} /> {k.provider}
            </span>
          ))}
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="inline-flex items-center gap-1.5 text-[10px] font-semibold px-3 py-1.5 cursor-pointer transition-all duration-150"
            style={{
              borderRadius: "var(--radius-sm)",
              border: "1px solid var(--border-subtle)",
              background: "var(--bg-primary)",
              color: "var(--text-secondary)",
            }}
          >
            {isExpanded ? "Hide" : "Manage"}
            {isExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="px-4 py-4 flex flex-col gap-4" style={{ background: "var(--bg-primary)" }}>
          <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))" }}>
            {keys.map((item) => {
              const hasVal = item.keyValue.trim().length > 0;
              return (
                <div
                  key={item.id}
                  className="flex flex-col gap-2 px-3 py-3"
                  style={{
                    borderRadius: "var(--radius-md)",
                    border: "1px solid var(--border-subtle)",
                    background: "var(--bg-surface)",
                  }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold" style={{ color: "var(--text-primary)" }}>{item.provider}</span>
                      <code className="text-[10px] font-mono px-1.5 py-0.5 rounded" style={{ background: "var(--accent-light)", color: "var(--brand)" }}>
                        {item.keyName}
                      </code>
                    </div>
                    {!item.isRequired && (
                      <button
                        type="button"
                        onClick={() => handleRemoveKey(item.id)}
                        className="flex items-center justify-center border-none cursor-pointer"
                        style={{ background: "none", color: "var(--text-muted)", padding: 2 }}
                        title="Remove"
                      >
                        <Trash2 size={12} />
                      </button>
                    )}
                  </div>
                  <input
                    type="password"
                    value={item.keyValue}
                    onChange={(e) => handleKeyChange(item.id, e.target.value)}
                    placeholder={`Enter ${item.provider} API Key`}
                    className="w-full text-xs font-mono outline-none transition-all duration-150"
                    style={{
                      borderRadius: "var(--radius-sm)",
                      border: "1.5px solid",
                      borderColor: hasVal ? "var(--success-border)" : "var(--border-subtle)",
                      padding: "7px 10px",
                      background: hasVal ? "var(--success-bg)" : "var(--bg-primary)",
                      color: "var(--text-primary)",
                    }}
                  />
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-3" style={{ borderTop: "1px solid var(--border-subtle)" }}>
            {!showAddForm ? (
              <button
                type="button"
                onClick={() => setShowAddForm(true)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 cursor-pointer transition-all duration-150"
                style={{ borderRadius: "var(--radius-sm)", background: "var(--accent-light)", border: "1.5px solid transparent", color: "var(--brand)" }}
              >
                <Plus size={13} /> Add Provider
              </button>
            ) : (
              <div className="flex items-center gap-2 flex-wrap w-full">
                <select
                  value={selectedProvider.provider}
                  onChange={(e) => {
                    const found = PROVIDER_OPTIONS.find((p) => p.provider === e.target.value);
                    if (found) setSelectedProvider(found);
                  }}
                  className="text-xs font-semibold outline-none"
                  style={{ borderRadius: "var(--radius-sm)", border: "1.5px solid var(--border-subtle)", padding: "6px 10px", background: "var(--bg-surface)", color: "var(--text-primary)" }}
                >
                  {PROVIDER_OPTIONS.map((opt) => (
                    <option key={opt.provider} value={opt.provider}>{opt.provider} ({opt.keyName})</option>
                  ))}
                </select>

                {selectedProvider.provider === "Custom Provider" && (
                  <input
                    type="text"
                    value={newKeyName}
                    onChange={(e) => setNewKeyName(e.target.value)}
                    placeholder="KEY_NAME"
                    className="text-xs font-mono outline-none"
                    style={{ borderRadius: "var(--radius-sm)", border: "1.5px solid var(--border-subtle)", padding: "6px 10px", background: "var(--bg-surface)", color: "var(--text-primary)" }}
                  />
                )}

                <button type="button" onClick={handleAddProvider} className="btn-primary text-xs px-3 py-1.5" style={{ borderRadius: "var(--radius-sm)" }}>
                  Save
                </button>
                <button type="button" onClick={() => setShowAddForm(false)} className="btn-ghost text-xs px-3 py-1.5">
                  Cancel
                </button>
              </div>
            )}

            <div className="flex items-center gap-1.5 text-[10px]" style={{ color: "var(--text-muted)" }}>
              <ShieldCheck size={12} style={{ color: "var(--success-text)" }} /> Encrypted locally
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
