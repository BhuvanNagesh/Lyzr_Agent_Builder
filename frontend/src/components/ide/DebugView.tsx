"use client";

import React from "react";
import { Bug, Play, Pause, Square, RotateCcw, SkipBack, Plus, Trash2, ChevronDown, ChevronUp, Zap, Terminal } from "lucide-react";

export const DebugView: React.FC = () => {
  const [running, setRunning] = React.useState(false);

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="p-2 border-b border-[var(--sidebar-border)] bg-[var(--sidebar-bg)] flex items-center justify-between">
        <h3 className="font-medium text-sm">RUN AND DEBUG</h3>
        <div className="flex items-center gap-1">
          <button className="btn-ghost btn-icon p-1" title="Start Debugging" onClick={() => setRunning(true)}>
            <Play size={12} className={running ? "text-[var(--text-muted)]" : "text-[var(--success-text)]"} />
          </button>
          {running && (
            <>
              <button className="btn-ghost btn-icon p-1" title="Pause"><Pause size={12} /></button>
              <button className="btn-ghost btn-icon p-1" title="Stop"><Square size={12} className="text-[var(--error-text)]" /></button>
              <button className="btn-ghost btn-icon p-1" title="Restart"><RotateCcw size={12} /></button>
              <button className="btn-ghost btn-icon p-1" title="Step Over"><SkipBack size={12} /></button>
            </>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-auto p-2 space-y-4">
        <DebugSection title="VARIABLES" empty="No variables">
          <div className="space-y-1 text-sm font-mono">
            <VariableRow name="agentId" value="lyzr_abc123" type="string" />
            <VariableRow name="config" value="AgentConfig" type="object" expandable />
            <VariableRow name="tools" value="[5 items]" type="array" expandable />
            <VariableRow name="lyzrConnected" value="true" type="boolean" />
          </div>
        </DebugSection>

        <DebugSection title="WATCH" empty="No watch expressions">
          <button className="btn-ghost btn-icon p-1 ml-4" title="Add Expression"><Plus size={12} /></button>
        </DebugSection>

        <DebugSection title="CALL STACK" empty="Not paused">
          <div className="text-sm">
            <div className="flex items-center gap-2 text-[var(--success-text)]">
              <Zap size={12} /> Agent Execution
            </div>
            <div className="ml-4 text-[var(--text-muted)] text-xs">generate_agent()</div>
            <div className="ml-4 text-[var(--text-muted)] text-xs">validate_ast()</div>
            <div className="ml-4 text-[var(--text-muted)] text-xs">send_to_backend()</div>
          </div>
        </DebugSection>

        <DebugSection title="BREAKPOINTS" empty="No breakpoints">
          <div className="space-y-1 text-sm font-mono">
            <BreakpointRow file="agent.py" line={42} enabled={true} condition="" />
            <BreakpointRow file="agent.py" line={67} enabled={false} condition="retry > 3" />
          </div>
        </DebugSection>
      </div>
    </div>
  );
};

function DebugSection({ title, empty, children }: { title: string; empty: string; children: React.ReactNode }) {
  return (
    <div>
      <h4 className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider mb-2 flex items-center justify-between">
        <span>{title}</span>
      </h4>
      <div className="text-sm text-[var(--text-muted)]">{children || empty}</div>
    </div>
  );
}

function VariableRow({ name, value, type, expandable }: { name: string; value: string; type: string; expandable?: boolean }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      {expandable && <ChevronRight size={10} className="text-[var(--text-muted)]" />}
      <span className="text-[var(--text-primary)] min-w-[120px]">{name}</span>
      <span className="text-[var(--text-muted)] text-xs px-1.5 py-0.5 rounded bg-[var(--bg-primary)]">{type}</span>
      <span className="font-mono text-[var(--text-primary)]">{value}</span>
    </div>
  );
}

function BreakpointRow({ file, line, enabled, condition }: { file: string; line: number; enabled: boolean; condition: string }) {
  return (
    <div className="flex items-center gap-2 opacity-{enabled ? 100 : 50}">
      <div className={`w-2 h-2 rounded-full ${enabled ? "bg-[var(--error-text)]" : "bg-[var(--text-muted)] border border-[var(--border-primary)]"}`} />
      <span className="font-mono text-[var(--text-primary)]">{file}:{line}</span>
      {condition && <span className="text-[var(--text-muted)] text-xs italic">{condition}</span>}
    </div>
  );
}

import { ChevronRight } from "lucide-react";