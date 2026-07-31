"use client";

import React from "react";
import { CheckCircle, X, Sparkles, Settings } from "lucide-react";
import { AgentProject, StepId } from "@/lib/wizard/types";
import { getVisibleSteps, getStepTitle, getStepDescription, canSkipStep } from "@/lib/wizard/projectStore";

interface WizardNavProps {
  project: AgentProject;
  currentStepIndex: number;
  visibleSteps: StepId[];
  onStepClick: (index: number) => void;
  onToggleAdvanced: () => void;
  showAdvanced: boolean;
}

const ADVANCED_STEP_IDS = [
  "promptEngineering", "decisionEngine", "workflow", "planning", "multiAgent",
  "humanApproval", "monitoring", "evaluation", "continuousImprovement",
  "fileOutput", "streaming", "structuredOutput"
] as const;

export function WizardNav({ project, currentStepIndex, visibleSteps, onStepClick, onToggleAdvanced, showAdvanced }: WizardNavProps) {
  // A step is "visited" if it's completed OR the user has moved past it (currentStepIndex > stepIndex)
  const isStepVisited = (stepIndex: number) => {
    const stepId = visibleSteps[stepIndex];
    const stepData = project.steps[stepId];
    return stepData?.completed || stepData?.skipped || stepIndex < currentStepIndex;
  };

  return (
    <div className="wizard-nav" style={styles.nav}>
      <div style={styles.navHeader}>
        <div style={styles.navTitle}>
          <Sparkles size={16} style={{ color: "var(--brand)" }} />
          <span>Agent Builder Wizard</span>
          <span style={styles.projectName}>{project.name}</span>
        </div>
        <button
          onClick={onToggleAdvanced}
          style={{ ...styles.advancedToggle, background: showAdvanced ? "var(--accent-light)" : "var(--bg-tertiary)", color: showAdvanced ? "var(--brand)" : "var(--text-muted)" }}
          title={showAdvanced ? "Hide advanced steps" : "Show advanced steps (12-24)"}
        >
          <Settings size={14} />
          {showAdvanced ? "Advanced" : "Basic"}
        </button>
      </div>

      <div style={styles.stepTracker} role="navigation" aria-label="Wizard steps">
        {visibleSteps.map((stepId, index) => {
          const isCurrent = index === currentStepIndex;
          const isCompleted = project.steps[stepId]?.completed;
          const isSkipped = project.steps[stepId]?.skipped;
          const isVisited = isStepVisited(index);

          return (
            <button
              key={stepId}
              onClick={() => onStepClick(index)}
              disabled={index > currentStepIndex + 1 && !isCompleted && !canSkipStep(stepId)}
              style={{
                ...styles.stepItem,
                ...(isCurrent ? styles.stepCurrent : {}),
                ...(isCompleted ? styles.stepCompleted : {}),
                ...(isSkipped ? styles.stepSkipped : {}),
                ...(isVisited && !isCurrent && !isCompleted ? styles.stepVisited : {}),
                opacity: index > currentStepIndex + 1 && !isCompleted ? 0.4 : 1,
              }}
              aria-current={isCurrent ? "step" : undefined}
              aria-label={isCurrent ? `Current: ${getStepTitle(stepId)}` : getStepTitle(stepId)}
            >
              <div style={{
                ...styles.stepCircle,
                ...(isCompleted && styles.stepCircleCompleted),
                ...(isSkipped && styles.stepCircleSkipped),
                ...(isVisited && !isCompleted && !isSkipped && !isCurrent && styles.stepCircleVisited),
              }}>
                {isCompleted && !isSkipped ? <CheckCircle size={12} style={{ color: "white" }} /> : isSkipped ? <X size={12} style={{ color: "white" }} /> : isVisited && !isCurrent ? <CheckCircle size={12} style={{ color: "white", opacity: 0.7 }} /> : <span style={styles.stepNumber}>{index + 1}</span>}
              </div>
              <div style={styles.stepLabel}>
                <span style={{ fontWeight: isCurrent ? 600 : 400, color: isCurrent ? "var(--brand)" : "var(--text-primary)" }}>{getStepTitle(stepId)}</span>
                <span style={styles.stepDesc}>{getStepDescription(stepId)}</span>
              </div>
            </button>
          );
        })}

        {showAdvanced && !visibleSteps.some(s => ADVANCED_STEP_IDS.includes(s as any)) && (
          <div style={styles.moreSteps}>
            <span style={styles.stepCircle}><span style={styles.stepNumber}>+</span></span>
            <div style={styles.stepLabel}>
              <span>{ADVANCED_STEP_IDS.length} advanced steps</span>
              <span style={styles.stepDesc}>Click "Advanced" to reveal</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  nav: {
    width: 260,
    background: "var(--bg-surface)",
    borderRight: "1px solid var(--border-subtle)",
    display: "flex",
    flexDirection: "column",
    height: "100%",
    overflow: "hidden",
  },
  navHeader: {
    padding: "8px 12px",
    borderBottom: "1px solid var(--border-subtle)",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexShrink: 0,
  },
  navTitle: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    fontSize: 12,
    fontWeight: 600,
    color: "var(--text-primary)",
  },
  projectName: {
    fontSize: 10,
    color: "var(--brand)",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
  },
  advancedToggle: {
    display: "flex",
    alignItems: "center",
    gap: 4,
    padding: "4px 8px",
    borderRadius: "var(--radius-sm)",
    border: "1px solid var(--border-subtle)",
    fontSize: 10,
    fontWeight: 600,
    textTransform: "uppercase",
    cursor: "pointer",
    background: "var(--bg-tertiary)",
    color: "var(--text-muted)",
  },
  stepTracker: {
    flex: 1,
    overflowY: "auto",
    padding: "4px 8px 8px",
    display: "flex",
    flexDirection: "column",
    gap: 4,
  },
  stepItem: {
    display: "flex",
    alignItems: "flex-start",
    gap: 6,
    padding: "6px 8px",
    borderRadius: "var(--radius-md)",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "transparent",
    background: "transparent",
    textAlign: "left",
    cursor: "pointer",
    transition: "all 0.15s",
  },
  stepCurrent: {
    background: "var(--accent-light)",
    borderColor: "var(--brand)",
  },
  // Light mode: soft green tint, dark mode: dark emerald tint
  stepCompleted: {
    background: "var(--success-bg)",
    borderColor: "var(--success-border)",
  },
  stepSkipped: {
    background: "var(--bg-tertiary)",
    borderColor: "var(--border-subtle)",
  },
  // Light mode: very light green, dark mode: subtle dark emerald
  stepVisited: {
    background: "var(--success-bg)",
    borderColor: "var(--success-border)",
  },
  stepCircle: {
    width: 24,
    height: 24,
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    background: "var(--bg-tertiary)",
    color: "var(--text-muted)",
    fontSize: 11,
    fontWeight: 600,
  },
  stepCircleCompleted: {
    background: "var(--success-text)",
    color: "white",
  },
  stepCircleSkipped: {
    background: "var(--text-muted)",
    color: "white",
  },
  stepCircleVisited: {
    background: "var(--success-text)",
    color: "white",
    opacity: 0.7,
  },
  stepNumber: {
    fontSize: 11,
    fontWeight: 600,
  },
  stepLabel: {
    flex: 1,
    minWidth: 0,
    display: "flex",
    flexDirection: "column",
    gap: 2,
  },
  stepDesc: {
    fontSize: 9,
    color: "var(--text-muted)",
    lineHeight: 1.3,
  },
  moreSteps: {
    display: "flex",
    alignItems: "flex-start",
    gap: 6,
    padding: "6px 8px",
    marginTop: 2,
    color: "var(--text-muted)",
    fontSize: 10,
  },
};