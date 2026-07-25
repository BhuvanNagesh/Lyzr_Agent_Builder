"use client";

import React, { useState, useCallback } from "react";
import { Send, Bot, User, Activity, Rocket, RefreshCw, Sparkles, Paperclip, X } from "lucide-react";
import { AgentConfig } from "./VisualBuilder";
import { sendChatMessageWithBackend } from "@/utils/apiClient";

interface Message {
  id: string;
  sender: "user" | "agent";
  text: string;
  timestamp: string;
  files?: File[];
}

interface SandboxChatPanelProps {
  builtAgent: {
    agentId: string;
    agentName: string;
    role: string;
    status: string;
    config: AgentConfig;
  } | null;
  onOpenDeployModal: () => void;
  apiKey?: string;
}

function generateDynamicPrompts(agent: SandboxChatPanelProps["builtAgent"]): string[] {
  if (!agent) return [];

  const { config, agentName, role, status } = agent;
  const goal = config?.goal || "Execute the assigned task";
  const instructions = config?.instructions || "";
  const model = config?.modelName || "LLM";
  const tools = config?.tools || [];

  const prompts: string[] = [];

  prompts.push(`${goal.slice(0, 60)}...`);

  if (role) {
    prompts.push(`What is your role: "${role.slice(0, 50)}..."?`);
  }

  if (tools.length > 0) {
    prompts.push(`What tools are available: ${tools.slice(0, 3).join(", ")}${tools.length > 3 ? "..." : ""}?`);
  }

  if (instructions) {
    prompts.push(`Explain your instructions: "${instructions.slice(0, 50)}..."`);
  }

  prompts.push(`Run a test with model ${model}`);

  return prompts.slice(0, 5);
}

export const SandboxChatPanel: React.FC<SandboxChatPanelProps> = ({
  builtAgent,
  onOpenDeployModal,
  apiKey,
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      sender: "agent",
      text: builtAgent
        ? `Hello! I am ${builtAgent.agentName}. My role: "${builtAgent.role}". How can I help you today?`
        : "Hello! Build an agent using the Visual Config or agent.py spec, then test it here in real time.",
      timestamp: "Just now",
    },
  ]);
  const [inputPrompt, setInputPrompt] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);

  const dynamicPrompts = generateDynamicPrompts(builtAgent);

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setAttachedFiles((prev) => [...prev, ...files]);
    e.target.value = "";
  }, []);

  const removeFile = useCallback((index: number) => {
    setAttachedFiles((prev) => prev.filter((_, i) => i !== index));
  }, []);

  async function handleSendMessage(e?: React.FormEvent, customText?: string) {
    if (e) e.preventDefault();
    const textToSend = customText || inputPrompt;
    if (!textToSend.trim() && attachedFiles.length === 0 || isTyping) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: "user",
      text: textToSend || `Uploaded ${attachedFiles.length} file(s)`,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      files: attachedFiles.length > 0 ? [...attachedFiles] : undefined,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputPrompt("");
    setAttachedFiles([]);
    setIsTyping(true);

    const res = await sendChatMessageWithBackend(textToSend || "Process uploaded files", builtAgent, apiKey);

    const botMsg: Message = {
      id: (Date.now() + 1).toString(),
      sender: "agent",
      text: res?.reply || `Response from ${builtAgent?.agentName || "Agent"}.`,
      timestamp: res?.timestamp || new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, botMsg]);
    setIsTyping(false);
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", borderRadius: 16, border: "1px solid #e2e8f0", background: "white", boxShadow: "0 8px 24px -18px rgba(15,23,42,0.12)", overflow: "hidden" }}>
      {/* Sandbox Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid #e2e8f0", background: "linear-gradient(to right, #f5f3ff, white, #f8fafc)", padding: "10px 16px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ position: "relative", width: 32, height: 32, borderRadius: "50%", background: "#eef2ff", border: "1px solid #c7d2fe", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Bot size={16} color="#6366f1" />
            <span style={{ position: "absolute", bottom: -1, right: -1, width: 8, height: 8, borderRadius: "50%", background: builtAgent ? "#22c55e" : "#94a3b8", border: "2px solid white" }} />
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "#1e293b" }}>
              {builtAgent ? `${builtAgent.agentName} (Interactive Sandbox)` : "Interactive Agent Sandbox"}
            </h3>
            <p style={{ margin: 0, fontSize: 10, color: "#64748b" }}>
              {builtAgent ? `Role: ${builtAgent.role.slice(0, 50)}... · Model: ${builtAgent.config.modelName} · ID: ${builtAgent.agentId}` : "Generate an agent to test custom queries"}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <button
            onClick={() => setMessages([{ id: "1", sender: "agent", text: "Chat reset. Send a message to test execution.", timestamp: "Just now" }])}
            style={{ borderRadius: 8, border: "1px solid #e2e8f0", background: "white", padding: "5px 10px", fontSize: 11, fontWeight: 600, color: "#475569", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 4 }}
          >
            <RefreshCw size={11} /> Clear
          </button>
          <button
            onClick={onOpenDeployModal}
            disabled={!builtAgent}
            style={{ borderRadius: 8, border: "none", background: "linear-gradient(to right, #6366f1, #4338ca)", padding: "5px 12px", fontSize: 11, fontWeight: 700, color: "white", cursor: builtAgent ? "pointer" : "not-allowed", opacity: builtAgent ? 1 : 0.4, display: "inline-flex", alignItems: "center", gap: 4 }}
          >
            <Rocket size={11} /> Deploy
          </button>
        </div>
      </div>

      {/* Messages Scroll Body */}
      <div style={{ flex: 1, overflowY: "auto", padding: 16, display: "flex", flexDirection: "column", gap: 12, background: "#f8fafc", minHeight: 260 }}>
        {messages.map((msg) => (
          <div
            key={msg.id}
            style={{ display: "flex", gap: 8, justifyContent: msg.sender === "user" ? "flex-end" : "flex-start" }}
          >
            {msg.sender === "agent" && (
              <div style={{ width: 28, height: 28, borderRadius: "50%", background: "#eef2ff", border: "1px solid #c7d2fe", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <Bot size={14} color="#6366f1" />
              </div>
            )}

            <div
              style={{
                maxWidth: "80%", borderRadius: 14, padding: "8px 14px", fontSize: 12, lineHeight: 1.5,
                background: msg.sender === "user" ? "#6366f1" : "white",
                color: msg.sender === "user" ? "white" : "#1e293b",
                border: msg.sender === "user" ? "none" : "1px solid #e2e8f0",
                boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
              }}
            >
              <p style={{ margin: 0, whiteSpace: "pre-wrap" }}>{msg.text}</p>
              {msg.files && msg.files.length > 0 && (
                <div style={{ marginTop: 8, display: "flex", flexWrap: "wrap", gap: 4 }}>
                  {msg.files.map((f, i) => (
                    <span key={i} style={{ fontSize: 9, background: "rgba(0,0,0,0.08)", padding: "2px 6px", borderRadius: 4 }}>
                      {f.name} ({(f.size / 1024).toFixed(1)} KB)
                    </span>
                  ))}
                </div>
              )}
              <span
                style={{
                  display: "block", fontSize: 9, marginTop: 4,
                  color: msg.sender === "user" ? "#c7d2fe" : "#94a3b8",
                  textAlign: msg.sender === "user" ? "right" : "left",
                }}
              >
                {msg.timestamp}
              </span>
            </div>

            {msg.sender === "user" && (
              <div style={{ width: 28, height: 28, borderRadius: "50%", background: "#e2e8f0", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <User size={14} color="#475569" />
              </div>
            )}
          </div>
        ))}

        {/* Typing Loading Indicator */}
        {isTyping && (
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "white", border: "1px solid #e2e8f0", padding: "6px 12px", borderRadius: 9999, width: "fit-content", fontSize: 11, color: "#6366f1", fontWeight: 600 }}>
            <span style={{ width: 12, height: 12, border: "2px solid #6366f1", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
            <span>Agent is executing & reasoning...</span>
          </div>
        )}
      </div>

      {/* Attached Files Preview */}
      {attachedFiles.length > 0 && (
        <div style={{ padding: "8px 16px", background: "#f8fafc", borderTop: "1px solid #f1f5f9", display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
          <Paperclip size={12} color="#6366f1" />
          <span style={{ fontSize: 10, fontWeight: 600, color: "#475569" }}>Attached:</span>
          {attachedFiles.map((f, i) => (
            <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: 4, background: "white", border: "1px solid #e2e8f0", padding: "2px 8px", borderRadius: 9999, fontSize: 10, color: "#475569" }}>
              {f.name}
              <button onClick={() => removeFile(i)} style={{ background: "none", border: "none", color: "#e11d48", cursor: "pointer", padding: 0, display: "flex" }}>
                <X size={10} />
              </button>
            </span>
          ))}
        </div>
      )}

      {/* Dynamic Suggested Prompts */}
      {dynamicPrompts.length > 0 && (
        <div style={{ padding: "8px 16px", background: "white", borderTop: "1px solid #f1f5f9", display: "flex", gap: 6, overflowX: "auto", flexWrap: "nowrap" }}>
          <Sparkles size={13} color="#6366f1" style={{ flexShrink: 0, marginTop: 4 }} />
          {dynamicPrompts.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => handleSendMessage(undefined, p)}
              style={{ borderRadius: 9999, background: "#f1f5f9", border: "1px solid #e2e8f0", padding: "3px 10px", fontSize: 10, fontWeight: 600, color: "#475569", cursor: "pointer", whiteSpace: "nowrap" }}
            >
              {p}
            </button>
          ))}
        </div>
      )}

      {/* Input Form with File Upload */}
      <form onSubmit={(e) => handleSendMessage(e)} style={{ borderTop: "1px solid #e2e8f0", padding: 12, background: "white", display: "flex", gap: 8 }}>
        <input
          type="file"
          id="file-upload"
          multiple
          onChange={handleFileChange}
          style={{ display: "none" }}
        />
        <label htmlFor="file-upload" style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 40, height: 40, borderRadius: 10, border: "1.5px solid #e2e8f0", background: "white", color: "#64748b", cursor: "pointer", transition: "all 0.15s", flexShrink: 0 }} title="Attach files">
          <Paperclip size={16} />
        </label>
        <input
          type="text"
          value={inputPrompt}
          onChange={(e) => setInputPrompt(e.target.value)}
          placeholder={builtAgent ? `Test ${builtAgent.agentName} with a prompt...` : "Type a prompt to test your agent..."}
          disabled={isTyping}
          style={{ flex: 1, borderRadius: 10, border: "1.5px solid #e2e8f0", padding: "8px 12px", fontSize: 12, outline: "none", background: "white" }}
        />
        <button
          type="submit"
          disabled={!inputPrompt.trim() && attachedFiles.length === 0 || isTyping}
          style={{ borderRadius: 10, background: "linear-gradient(to right, #6366f1, #4338ca)", color: "white", border: "none", padding: "8px 16px", fontSize: 12, fontWeight: 700, cursor: (inputPrompt.trim() || attachedFiles.length > 0) && !isTyping ? "pointer" : "not-allowed", opacity: (inputPrompt.trim() || attachedFiles.length > 0) && !isTyping ? 1 : 0.4, display: "flex", alignItems: "center", justifyContent: "center" }}
        >
          <Send size={14} />
        </button>
      </form>
    </div>
  );
};