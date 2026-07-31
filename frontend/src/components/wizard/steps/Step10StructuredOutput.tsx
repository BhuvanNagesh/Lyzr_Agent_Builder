"use client";

import React from "react";
import { AgentProject, StepId } from "@/lib/wizard/types";
import { CodeEditor } from "../CodeEditor";
import { getStepConfig } from "@/lib/wizard/wizardStepsConfig";
import { ConceptBreakdown } from "../ConceptBreakdown";
import { DocLinks } from "../DocLinks";

interface StepProps {
  project: AgentProject;
  onSave: (stepId: StepId, data: any) => void;
  onComplete: (stepId: StepId, data?: any) => void;
  onSkip: (stepId: StepId) => void;
}

export const Step10StructuredOutput: React.FC<StepProps> = ({ project, onSave, onComplete, onSkip }) => {
  const config = getStepConfig("structuredOutput");
  const existingCode = project.steps.structuredOutput.data?.rawCode || "";
  const [code, setCode] = React.useState(existingCode || config.codeTemplate);

  const handleChange = (newCode: string) => {
    setCode(newCode);
    onSave("structuredOutput", { rawCode: newCode });
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", flex: 1, gap: 16 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: "var(--text-primary)" }}>{config.icon} {config.title}</h3>
          <p style={{ margin: "2px 0 0", fontSize: 13, color: "var(--text-muted)" }}>{config.subtitle}</p>
        </div>
      </div>

      <ConceptBreakdown concepts={config.concepts} />

      <DocLinks links={config.docLinks || []} />

      <CodeEditor
        value={code}
        onChange={handleChange}
        fileName={config.fileName}
        minHeight={config.minHeight}
        maxHeight={config.maxHeight}
        placeholder="Define your Pydantic models here..."
      />
    </div>
  );
};