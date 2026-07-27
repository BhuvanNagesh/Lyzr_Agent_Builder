"use client";

import React from "react";
import { Settings, Key, Palette, Moon, Sun, Zap } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { ApiKeyManager } from "@/components/ApiKeyManager";

interface SettingsViewProps {
  apiKeys: any[];
  onOpenApiKeys: () => void;
  onChangeKeys: (keys: any[]) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ apiKeys, onOpenApiKeys, onChangeKeys }) => {
  const [activeSection, setActiveSection] = React.useState("general");

  const sections = [
    { id: "general", label: "General", icon: Settings },
    { id: "api-keys", label: "API Keys", icon: Key },
    { id: "keyboard", label: "Keyboard", icon: Zap },
    { id: "appearance", label: "Appearance", icon: Palette },
  ];

  return (
    <div className="flex h-full overflow-hidden" style={{ background: "var(--bg-primary)", borderRadius: "var(--radius-lg)" }}>
      <div className="flex flex-col flex-shrink-0" style={{ width: 180, borderRight: "1px solid var(--border-subtle)", background: "var(--bg-surface)" }}>
        <div className="px-4 py-3" style={{ borderBottom: "1px solid var(--border-subtle)" }}>
          <h3 className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>Settings</h3>
        </div>
        <nav className="flex-1 overflow-y-auto py-2 px-2">
          {sections.map((section) => {
            const isActive = activeSection === section.id;
            return (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className="flex items-center gap-2.5 w-full text-left text-xs py-1.5 px-3 border-none cursor-pointer transition-all duration-150"
                style={{
                  background: isActive ? "var(--brand)" : "transparent",
                  color: isActive ? "#fff" : "var(--text-muted)",
                  borderRadius: "var(--radius-md)",
                  marginBottom: 2,
                }}
              >
                <section.icon size={13} />
                <span>{section.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="flex-1 overflow-y-auto p-5" style={{ background: "var(--bg-primary)" }}>
        {activeSection === "api-keys" && (
          <ApiKeysSettings apiKeys={apiKeys} onOpenApiKeys={onOpenApiKeys} onChangeKeys={onChangeKeys} />
        )}
        {activeSection === "general" && <GeneralSettings />}
        {activeSection === "keyboard" && <KeyboardSettings />}
        {activeSection === "appearance" && <AppearanceSettings />}
      </div>
    </div>
  );
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-6">
      <h4 className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: "var(--text-muted)" }}>{title}</h4>
      <div className="flex flex-col gap-3">{children}</div>
    </div>
  );
}

function SettingRow({ label, description, children }: { label: string; description?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between px-4 py-3" style={{ background: "var(--bg-surface)", borderRadius: "var(--radius-md)", border: "1px solid var(--border-subtle)" }}>
      <div className="flex flex-col min-w-0" style={{ flex: "0 1 auto" }}>
        <label className="text-xs font-medium" style={{ color: "var(--text-primary)" }}>{label}</label>
        {description && <p className="text-[11px] mt-0.5" style={{ color: "var(--text-muted)" }}>{description}</p>}
      </div>
      <div className="flex-shrink-0 ml-4">{children}</div>
    </div>
  );
}

function GeneralSettings() {
  const [autoSave, setAutoSave] = React.useState(() => localStorage.getItem("hdevs_autosave") !== "off");
  const [confirmExit, setConfirmExit] = React.useState(() => localStorage.getItem("hdevs_confirm_exit") !== "false");

  React.useEffect(() => { localStorage.setItem("hdevs_autosave", autoSave ? "afterDelay" : "off"); }, [autoSave]);
  React.useEffect(() => { localStorage.setItem("hdevs_confirm_exit", confirmExit ? "true" : "false"); }, [confirmExit]);

  return (
    <div style={{ maxWidth: 560 }}>
      <Section title="Application">
        <SettingRow label="Auto Save" description="Automatically save editor changes">
          <div className="toggle-track" data-on={autoSave} onClick={() => setAutoSave(!autoSave)} role="switch" tabIndex={0}>
            <div className="toggle-thumb" />
          </div>
        </SettingRow>
        <SettingRow label="Confirm on Exit" description="Confirm before closing with unsaved changes">
          <div className="toggle-track" data-on={confirmExit} onClick={() => setConfirmExit(!confirmExit)} role="switch" tabIndex={0}>
            <div className="toggle-thumb" />
          </div>
        </SettingRow>
      </Section>
    </div>
  );
}

function ApiKeysSettings({ apiKeys, onOpenApiKeys, onChangeKeys }: { apiKeys: any[]; onOpenApiKeys: () => void; onChangeKeys: (keys: any[]) => void }) {
  const [showManager, setShowManager] = React.useState(false);
  const activeKeys = apiKeys.filter(k => k.keyValue.trim()).length;

  if (showManager) {
    return (
      <div style={{ maxWidth: 560 }}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>Manage API Keys</h3>
          <button onClick={() => setShowManager(false)} className="btn-ghost text-xs px-2 py-1">Back to Settings</button>
        </div>
        <ApiKeyManager keys={apiKeys} onChangeKeys={onChangeKeys} />
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 560 }}>
      <Section title="API Keys">
        <div className="px-4 py-3 flex items-center gap-3" style={{ background: "var(--bg-surface)", borderRadius: "var(--radius-md)", border: "1px solid var(--border-subtle)" }}>
          <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: "var(--accent-light)" }}>
            <Key size={16} style={{ color: "var(--brand)" }} />
          </div>
          <div className="flex-1">
            <p className="text-xs font-medium" style={{ color: "var(--text-primary)" }}>Multi-Provider LLM &amp; Lyzr Keys</p>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>{activeKeys} active key{activeKeys !== 1 ? "s" : ""} configured</p>
          </div>
          <button onClick={() => setShowManager(true)} className="btn-primary text-xs px-3 py-1.5 gap-1.5" style={{ borderRadius: "var(--radius-sm)" }}>
            <Key size={12} /> Manage
          </button>
        </div>
        {apiKeys.filter(k => k.keyValue.trim()).map(key => (
          <SettingRow key={key.id} label={key.provider} description={`${key.keyName}${key.isRequired ? " (required)" : ""}`}>
            <input type="password" className="input w-[250px] font-mono text-xs" value={key.keyValue} readOnly style={{ opacity: 0.7, cursor: "default" }} tabIndex={-1} />
          </SettingRow>
        ))}
      </Section>
    </div>
  );
}

function KeyboardSettings() {
  return (
    <div style={{ maxWidth: 560 }}>
      <Section title="Common Shortcuts">
        <div className="flex flex-col gap-1.5">
          {[
            ["Ctrl+Shift+P", "Command Palette"],
            ["Ctrl+B", "Toggle Sidebar"],
            ["Ctrl+J", "Toggle Panel"],
            ["Ctrl+N", "New Agent"],
            ["Ctrl+S", "Save Agent"],
            ["Ctrl+Shift+E", "Focus Explorer"],
            ["Ctrl+`", "Toggle Terminal"],
            ["Ctrl+Enter", "Generate Agent"],
          ].map(([key, action]) => (
            <div key={key} className="flex items-center justify-between px-3.5 py-2" style={{ background: "var(--bg-surface)", borderRadius: "var(--radius-md)", border: "1px solid var(--border-subtle)" }}>
              <span className="text-xs" style={{ color: "var(--text-primary)" }}>{action}</span>
              <kbd className="px-2 py-0.5 text-[10px] font-mono" style={{ background: "var(--bg-tertiary)", borderRadius: "var(--radius-sm)", color: "var(--text-muted)" }}>{key}</kbd>
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
}

function AppearanceSettings() {
  const { theme, setTheme } = useTheme();
  const [fontFamily, setFontFamily] = React.useState(() => localStorage.getItem("hdevs_font_family") || "JetBrains Mono, Monaco, Consolas");
  const [fontSize, setFontSize] = React.useState(() => parseInt(localStorage.getItem("hdevs_font_size") || "13"));
  const [fontLigatures, setFontLigatures] = React.useState(() => localStorage.getItem("hdevs_font_ligatures") !== "false");

  const updateFontFamily = (val: string) => {
    localStorage.setItem("hdevs_font_family", val);
    setFontFamily(val);
    window.dispatchEvent(new CustomEvent("editor-font-change", { detail: val }));
  };
  const updateFontSize = (val: number) => {
    localStorage.setItem("hdevs_font_size", val.toString());
    setFontSize(val);
    window.dispatchEvent(new CustomEvent("editor-font-size-change", { detail: val }));
  };
  const toggleFontLigatures = () => {
    const next = !fontLigatures;
    localStorage.setItem("hdevs_font_ligatures", next ? "true" : "false");
    setFontLigatures(next);
    window.dispatchEvent(new CustomEvent("editor-font-ligatures-change", { detail: next }));
  };

  return (
    <div style={{ maxWidth: 560 }}>
      <Section title="Theme">
        <SettingRow label="Color Theme">
          <select className="select" style={{ width: 180 }} value={theme} onChange={e => setTheme(e.target.value as "light" | "dark")}>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </SettingRow>
        <SettingRow label="Quick Toggle">
          <div className="flex items-center gap-2">
            <button className={`btn-ghost btn-icon-sm ${theme === "light" ? "bg-[var(--accent-light)]" : ""}`} title="Light Mode" onClick={() => setTheme("light" as const)}>
              <Sun size={14} />
            </button>
            <button className={`btn-ghost btn-icon-sm ${theme === "dark" ? "bg-[var(--accent-light)]" : ""}`} title="Dark Mode" onClick={() => setTheme("dark" as const)}>
              <Moon size={14} />
            </button>
          </div>
        </SettingRow>
      </Section>
      <Section title="Font">
        <SettingRow label="Font Family">
          <select className="select" style={{ width: 180 }} value={fontFamily} onChange={e => updateFontFamily(e.target.value)}>
            <option value="JetBrains Mono, Monaco, Consolas">JetBrains Mono</option>
            <option value="Fira Code, Consolas, monospace">Fira Code</option>
            <option value="Source Code Pro, Consolas, monospace">Source Code Pro</option>
            <option value="Cascadia Code, Consolas, monospace">Cascadia Code</option>
            <option value="Menlo, Monaco, monospace">Menlo</option>
            <option value="'Courier New', monospace">Courier New</option>
          </select>
        </SettingRow>
        <SettingRow label="Font Size">
          <div className="flex items-center gap-2.5">
            <input type="range" className="w-[100px]" min={10} max={24} value={fontSize} onChange={e => updateFontSize(parseInt(e.target.value))} />
            <span className="text-xs w-5 text-right font-mono" style={{ color: "var(--text-muted)" }}>{fontSize}</span>
          </div>
        </SettingRow>
        <SettingRow label="Font Ligatures">
          <div className="toggle-track" data-on={fontLigatures} onClick={toggleFontLigatures} role="switch" tabIndex={0}>
            <div className="toggle-thumb" />
          </div>
        </SettingRow>
      </Section>
    </div>
  );
}
