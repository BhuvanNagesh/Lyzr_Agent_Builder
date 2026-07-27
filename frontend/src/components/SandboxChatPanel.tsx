"use client";

import React, { useState, useCallback, useRef, useEffect } from "react";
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
  if (role) prompts.push(`What is your role: "${role.slice(0, 50)}..."?`);
  if (tools.length > 0) prompts.push(`What tools are available: ${tools.slice(0, 3).join(", ")}${tools.length > 3 ? "..." : ""}?`);
  if (instructions) prompts.push(`Explain your instructions: "${instructions.slice(0, 50)}..."`);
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
        : "Hello! Build an agent using the editor, then test it here in real time.",
      timestamp: "Just now",
    },
  ]);
  const [inputPrompt, setInputPrompt] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const dynamicPrompts = generateDynamicPrompts(builtAgent);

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

      <form onSubmit={handleSendMessage} className="flex items-center gap-2 px-2 py-2" style={{ borderTop: "1px solid var(--border-subtle)", background: "var(--bg-surface)" }}>
        <input type="file" id="chat-file-upload" multiple onChange={handleFileChange} className="hidden" />
        <label htmlFor="chat-file-upload" className="btn-ghost btn-icon-sm cursor-pointer flex-shrink-0" title="Attach files">
          <Paperclip size={13} />
        </label>
        <input
          type="text"
          value={inputPrompt}
          onChange={(e) => setInputPrompt(e.target.value)}
          placeholder={builtAgent ? `Test ${builtAgent.agentName}...` : "Build an agent first to test"}
          disabled={isTyping}
          className="flex-1 text-xs outline-none border-none"
          style={{ background: "transparent", color: "var(--text-primary)", padding: "6px 0" }}
        />
        <button
          type="submit"
          disabled={!inputPrompt.trim() && attachedFiles.length === 0 || isTyping}
          className="btn-primary btn-icon-sm flex-shrink-0"
          style={{ borderRadius: "var(--radius-sm)" }}
        >
          <Send size={13} />
        </button>
      </form>
    </div>
  );
};
