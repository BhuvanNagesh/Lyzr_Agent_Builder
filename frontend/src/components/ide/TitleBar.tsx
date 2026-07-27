"use client";

import React from "react";
import { Sparkles } from "lucide-react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export const TitleBar: React.FC = () => {
  return (
    <div
      className="flex items-center justify-between px-4"
      style={{
        height: "var(--title-bar-height)",
        userSelect: "none",
        background: "var(--bg-primary)",
        borderBottom: "1px solid var(--border-subtle)",
      }}
    >
      <div className="flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "linear-gradient(135deg, var(--brand), var(--brand-dark))" }}>
          <Sparkles size={14} className="text-white" />
        </div>
        <h1 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>Agent Builder</h1>
        <span className="text-[10px]" style={{ color: "var(--text-muted)" }}>Powered by Lyzr ADK</span>
      </div>
      <ThemeToggle />
    </div>
  );
};
