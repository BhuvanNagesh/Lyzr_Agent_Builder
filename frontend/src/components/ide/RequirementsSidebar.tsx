"use client";

import React from "react";
import { getStepConfig } from "@/lib/wizard/wizardStepsConfig";
import { ConceptBreakdown } from "@/components/wizard/ConceptBreakdown";
import { DocLinks } from "@/components/wizard/DocLinks";
import { CodeEditor } from "@/components/wizard/CodeEditor";

interface RequirementsSidebarProps {
  rawCode: string;
  onChange: (code: string) => void;
}

export const RequirementsSidebar: React.FC<RequirementsSidebarProps> = ({ rawCode, onChange }) => {
  const config = getStepConfig("requirements");
  const [code, setCode] = React.useState(rawCode || config.codeTemplate);

  React.useEffect(() => {
    setCode(rawCode || config.codeTemplate);
  }, [rawCode, config.codeTemplate]);

  const handleChange = (newCode: string) => {
    setCode(newCode);
    onChange(newCode);
  };

  return (
    <div className="flex flex-col overflow-auto" style={{ padding: "8px 10px", fontSize: "12px", gap: 8, height: "100%" }}>
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
          <span style={{ fontSize: 16 }}>{config.icon}</span>
          <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>{config.title}</span>
        </div>
        <p style={{ margin: 0, fontSize: 11, color: "var(--text-muted)" }}>{config.subtitle}</p>
      </div>

      <ConceptBreakdown concepts={config.concepts} />

      <DocLinks links={config.docLinks || []} />

      <div style={{ flex: 1, minHeight: 0 }}>
        <CodeEditor
          value={code}
          onChange={handleChange}
          fileName={config.fileName}
          minHeight={config.minHeight}
          maxHeight="100%"
          placeholder="Define your agent name and description..."
        />
      </div>
    </div>
  );
};
