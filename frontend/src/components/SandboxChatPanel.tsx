"use client";

import React, { useState, useCallback, useRef, useEffect, useMemo } from "react";
import { Send, Bot, User, Rocket, RefreshCw, Sparkles, Paperclip, X } from "lucide-react";
import { sendChatMessageWithBackend } from "@/utils/apiClient";

interface AgentConfig {
  agentName: string;
  agentTypes: string[];
  role: string;
  goal: string;
  instructions: string;
  outputFormat: string;
  confidenceThreshold: number;
  provider: string;
  modelName: string;
  temperature: number;
  memoryEnabled: boolean;
  shortTermMemory: boolean;
  longTermMemory: boolean;
  tools: string[];
  guardrails: string[];
}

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
  const { config, agentName, role } = agent;
  const goal = config?.goal || "";
  const instructions = config?.instructions || "";
  const model = config?.modelName || "LLM";
  const tools = config?.tools || [];
  const provider = config?.provider || "";

  const prompts: string[] = [];

  if (goal) prompts.push(goal.length > 80 ? `${goal.slice(0, 77)}...` : goal);
  if (role) prompts.push(`Explain your role as "${agentName}"`);
  if (tools.length > 0) {
    const toolList = tools.join(", ");
    prompts.push(`Use your ${toolList.length > 40 ? tools.slice(0, 2).join(" and ") + " tools" : toolList} to help me`);
  }
  if (instructions) {
    const short = instructions.length > 60 ? `${instructions.slice(0, 57)}...` : instructions;
    prompts.push(`Follow these instructions: "${short}"`);
  }
  prompts.push(`Run a test using ${provider ? `${provider} ` : ""}${model}`);
  prompts.push(`Summarize what you can do and how you work`);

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
        : "Hello! Build an agent using the editor, then test it here in real time.",
      timestamp: "Just now",
    },
  ]);
  const [inputPrompt, setInputPrompt] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const dynamicPrompts = useMemo(() => generateDynamicPrompts(builtAgent), [builtAgent]);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => { scrollToBottom(); }, [messages, scrollToBottom]);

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

    const res = await sendChatMessageWithBackend(textToSend || "Process uploaded files", builtAgent, apiKey, attachedFiles.length > 0 ? attachedFiles : undefined);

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
    <div className="flex flex-col h-full" style={{ background: "var(--bg-panel)" }}>
      <div className="flex items-center justify-between px-3 py-2" style={{ borderBottom: "1px solid var(--border-subtle)", background: "var(--bg-surface)" }}>
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="relative flex items-center justify-center flex-shrink-0" style={{ width: 28, height: 28, borderRadius: "var(--radius-full)", background: "var(--accent-light)" }}>
            <Bot size={12} style={{ color: "var(--brand)" }} />
            <span
              className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full"
              style={{
                background: builtAgent ? "var(--success-text)" : "var(--text-muted)",
                border: "2px solid var(--bg-surface)",
              }}
            />
          </div>
          <div className="min-w-0">
            <h3 className="text-xs font-semibold truncate m-0" style={{ color: "var(--text-primary)" }}>
              {builtAgent ? `${builtAgent.agentName}` : "Sandbox Chat"}
            </h3>
            <p className="text-[10px] truncate m-0" style={{ color: "var(--text-muted)", maxWidth: 200 }}>
              {builtAgent ? `${builtAgent.role.slice(0, 40)}... · ${builtAgent.config.modelName}` : "Build an agent to start testing"}
            </p>
          </div>
        </div>
        <button
          onClick={() => setMessages([{ id: "1", sender: "agent", text: "Chat reset. Send a message to test execution.", timestamp: "Just now" }])}
          className="btn-ghost btn-icon-sm flex-shrink-0"
          title="Clear chat"
        >
          <RefreshCw size={12} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-3 flex flex-col gap-3" style={{ minHeight: 200, background: "var(--bg-panel)" }}>
        {messages.map((msg) => (
          <div key={msg.id} className={`flex gap-2 ${msg.sender === "user" ? "justify-end" : ""}`}>
            {msg.sender === "agent" && (
              <div className="flex items-center justify-center flex-shrink-0" style={{ width: 28, height: 28, borderRadius: "var(--radius-full)", background: "var(--accent-light)" }}>
                <Bot size={12} style={{ color: "var(--brand)" }} />
              </div>
            )}
            <div
              className="max-w-[80%] px-3 py-2 text-sm leading-relaxed"
              style={{
                borderRadius: "var(--radius-md)",
                background: msg.sender === "user" ? "var(--brand)" : "var(--bg-surface)",
                color: msg.sender === "user" ? "#fff" : "var(--text-primary)",
                border: msg.sender === "user" ? "none" : "1px solid var(--border-subtle)",
                borderBottomRightRadius: msg.sender === "user" ? 4 : "var(--radius-md)",
                borderBottomLeftRadius: msg.sender === "agent" ? 4 : "var(--radius-md)",
              }}
            >
              <p className="whitespace-pre-wrap text-xs m-0">{msg.text}</p>
              {msg.files && msg.files.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {msg.files.map((f, i) => (
                    <span key={i} className="text-[9px] px-2 py-0.5 rounded" style={{ background: msg.sender === "user" ? "rgba(255,255,255,0.15)" : "var(--bg-tertiary)", color: msg.sender === "user" ? "rgba(255,255,255,0.8)" : "var(--text-muted)" }}>
                      {f.name} ({(f.size / 1024).toFixed(1)} KB)
                    </span>
                  ))}
                </div>
              )}
              <span className="block text-[9px] mt-1" style={{ color: msg.sender === "user" ? "rgba(255,255,255,0.55)" : "var(--text-muted)", textAlign: msg.sender === "user" ? "right" : "left" }}>
                {msg.timestamp}
              </span>
            </div>
            {msg.sender === "user" && (
              <div className="flex items-center justify-center flex-shrink-0" style={{ width: 28, height: 28, borderRadius: "var(--radius-full)", background: "var(--bg-tertiary)" }}>
                <User size={12} style={{ color: "var(--text-muted)" }} />
              </div>
            )}
          </div>
        ))}

        {isTyping && (
          <div className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium self-start" style={{ borderRadius: "var(--radius-full)", background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", color: "var(--brand)" }}>
            <div className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" />
            Agent is thinking...
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {attachedFiles.length > 0 && (
        <div className="flex items-center gap-1.5 px-3 py-2 flex-wrap" style={{ borderTop: "1px solid var(--border-subtle)", background: "var(--bg-surface)" }}>
          <Paperclip size={11} style={{ color: "var(--brand)" }} />
          {attachedFiles.map((f, i) => (
            <span key={i} className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full" style={{ background: "var(--bg-tertiary)", color: "var(--text-muted)" }}>
              {f.name}
              <button onClick={() => removeFile(i)} className="border-none cursor-pointer p-0" style={{ background: "none", color: "var(--error-text)" }}>
                <X size={9} />
              </button>
            </span>
          ))}
        </div>
      )}

      {dynamicPrompts.length > 0 && !isTyping && (
        <div className="flex items-center gap-1 px-3 py-2 overflow-x-auto" style={{ borderTop: "1px solid var(--border-subtle)", background: "var(--bg-panel)" }}>
          <Sparkles size={11} style={{ color: "var(--brand)", flexShrink: 0 }} />
          {dynamicPrompts.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => handleSendMessage(undefined, p)}
              className="whitespace-nowrap text-[10px] font-medium px-2.5 py-1 rounded-full cursor-pointer transition-all duration-150"
              style={{ background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", color: "var(--text-muted)" }}
              onMouseEnter={e => { e.currentTarget.style.background = "var(--accent-light)"; e.currentTarget.style.color = "var(--brand)"; }}
              onMouseLeave={e => { e.currentTarget.style.background = "var(--bg-surface)"; e.currentTarget.style.color = "var(--text-muted)"; }}
            >
              {p}
            </button>
          ))}
        </div>
      )}

      <form onSubmit={handleSendMessage} className="flex items-center gap-2 px-3 py-3" style={{ borderTop: "1px solid var(--border-default)", background: "var(--bg-surface)" }}>
        <input type="file" id="chat-file-upload" multiple onChange={handleFileChange} className="hidden" />
        <label htmlFor="chat-file-upload" className="btn-ghost btn-icon-sm cursor-pointer flex-shrink-0" title="Attach files">
          <Paperclip size={14} />
        </label>
        <div className="flex-1 relative" style={{ minWidth: 0 }}>
          <input
            type="text"
            value={inputPrompt}
            onChange={(e) => setInputPrompt(e.target.value)}
            placeholder={builtAgent ? `Test ${builtAgent.agentName}...` : "Build an agent first to test"}
            disabled={isTyping}
            className="w-full text-xs outline-none transition-all duration-150"
            style={{
              background: "var(--input-bg)",
              color: "var(--text-primary)",
              border: "1.5px solid var(--input-border)",
              borderRadius: "var(--radius-sm)",
              padding: "8px 36px 8px 12px",
            }}
            onFocus={e => { e.currentTarget.style.borderColor = "var(--input-focus-border)"; e.currentTarget.style.boxShadow = "0 0 0 3px var(--accent-glow)"; }}
            onBlur={e => { e.currentTarget.style.borderColor = "var(--input-border)"; e.currentTarget.style.boxShadow = "none"; }}
          />
        </div>
        <button
          type="submit"
          disabled={!inputPrompt.trim() && attachedFiles.length === 0 || isTyping}
          className="btn-primary flex items-center justify-center flex-shrink-0"
          style={{ width: 34, height: 34, borderRadius: "var(--radius-sm)", padding: 0 }}
        >
          <Send size={15} />
        </button>
      </form>
    </div>
  );
};