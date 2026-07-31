"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { ChevronLeft, ChevronRight, Sparkles, X, Check, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { ApiKeyItem } from "@/components/ApiKeyManager";
import { WizardNav } from "@/components/wizard/WizardNav";
import { compileProjectToNativeADK } from "@/lib/wizard/projectCompiler";
import { loadProject, updateStepData, markStepCompleted, markStepSkipped, setCurrentStep, toggleAdvanced, getVisibleSteps, canSkipStep } from "@/lib/wizard/projectStore";
import { CORE_STEPS as CORE_STEP_META, type CoreStepId, type StepId, type AgentProject } from "@/lib/wizard/types";
import { Step01Requirements } from "@/components/wizard/steps/Step01Requirements";
import { Step02Architecture } from "@/components/wizard/steps/Step02Architecture";
import { Step03Persona } from "@/components/wizard/steps/Step03Persona";
import { Step04Model } from "@/components/wizard/steps/Step04Model";
import { Step05Knowledge } from "@/components/wizard/steps/Step05Knowledge";
import { Step06Memory } from "@/components/wizard/steps/Step06Memory";
import { Step07Tools } from "@/components/wizard/steps/Step07Tools";
import { Step08Contexts } from "@/components/wizard/steps/Step08Contexts";
import { Step09Guardrails } from "@/components/wizard/steps/Step09Guardrails";
import { Step10StructuredOutput } from "@/components/wizard/steps/Step10StructuredOutput";
import { Step11FileOutput } from "@/components/wizard/steps/Step11FileOutput";
import { Step12Streaming } from "@/components/wizard/steps/Step12Streaming";
import { Step13Evaluation } from "@/components/wizard/steps/Step13Evaluation";
import { ProgressRing, StepTransition, Toast, ToastContainer, Confetti, FadeIn } from "@/components/wizard/WizardAnimations";

const STEP_COMPONENTS: Record<CoreStepId, React.FC<{ project: AgentProject; onSave: (stepId: StepId, data: any) => void; onComplete: (stepId: StepId, data?: any) => void; onSkip: (stepId: StepId) => void }>> = {
  requirements: Step01Requirements,
  architecture: Step02Architecture,
  persona: Step03Persona,
  model: Step04Model,
  knowledge: Step05Knowledge,
  memory: Step06Memory,
  tools: Step07Tools,
  contexts: Step08Contexts,
  guardrails: Step09Guardrails,
  structuredOutput: Step10StructuredOutput,
  fileOutput: Step11FileOutput,
  streaming: Step12Streaming,
  evaluation: Step13Evaluation,
};

interface ToastItem {
  id: number;
  message: string;
  type: "success" | "error" | "info" | "warning";
}

interface InlineStepWizardProps {
  project: AgentProject;
  onClose: () => void;
  onCodeGenerated: (code: string) => void;
  apiKeys?: any[];
}

export function InlineStepWizard({ project: initialProject, onClose, onCodeGenerated, apiKeys }: InlineStepWizardProps) {
  const [project, setProject] = useState<AgentProject>(initialProject);
  const projectRef = useRef(project);
  projectRef.current = project;
  const [currentStepIndex, setCurrentStepIndex] = useState(initialProject.currentStep || 0);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [showConfetti, setShowConfetti] = useState(false);
  const toastIdRef = useRef(0);

  const toastTimersRef = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());

  const addToast = useCallback((message: string, type: "success" | "error" | "info" | "warning" = "info") => {
    const id = toastIdRef.current++;
    setToasts(prev => [...prev, { id, message, type }]);
    const timer = setTimeout(() => {
      toastTimersRef.current.delete(id);
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
    toastTimersRef.current.set(id, timer);
  }, []);

  useEffect(() => {
    return () => {
      toastTimersRef.current.forEach(timer => clearTimeout(timer));
      toastTimersRef.current.clear();
    };
  }, []);

  const removeToast = useCallback((id: number) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const visibleSteps = project ? getVisibleSteps(project) : CORE_STEP_META.map(s => s.id);
  const currentStepId = visibleSteps[currentStepIndex];
  const totalSteps = visibleSteps.length;
  const currentStepNumber = currentStepIndex + 1;
  const isLastStep = currentStepIndex >= totalSteps - 1;
  const progress = ((currentStepIndex + 1) / totalSteps) * 100;

  const handleStepClick = useCallback((index: number) => {
    const p = projectRef.current;
    if (!p) return;
    const stepId = visibleSteps[index];
    const stepData = p.steps[stepId];
    if (index <= currentStepIndex + 1 || stepData?.completed) {
      setCurrentStepIndex(index);
      setProject(setCurrentStep(p, index));
    }
  }, [visibleSteps, currentStepIndex]);

  const handleToggleAdvanced = useCallback(() => {
    const p = projectRef.current;
    if (!p) return;
    const updated = toggleAdvanced(p, !showAdvanced);
    setProject(updated);
    setShowAdvanced(!showAdvanced);
  }, [showAdvanced]);

  const handleStepSave = useCallback((stepId: StepId, data: any) => {
    const p = projectRef.current;
    if (!p) return;
    const updated = updateStepData(p, stepId, { data, updatedAt: new Date().toISOString() });
    setProject(updated);
  }, []);

  const handleStepComplete = useCallback((stepId: StepId, stepData?: any) => {
    const p = projectRef.current;
    if (!p) return;
    let updated = p;
    if (stepData !== undefined) {
      updated = updateStepData(p, stepId, { data: stepData, updatedAt: new Date().toISOString() });
    }
    updated = markStepCompleted(updated, stepId);
    setProject(updated);
    addToast(`Step "${stepId}" completed!`, "success");
    if (isLastStep) {
      const code = compileProjectToNativeADK(updated, apiKeys);
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 3000);
      addToast("Agent generated successfully! 🎉", "success");
      setTimeout(() => onCodeGenerated(code), 500);
    } else {
      const nextIndex = currentStepIndex + 1;
      setCurrentStepIndex(nextIndex);
      setProject(setCurrentStep(updated, nextIndex));
    }
  }, [currentStepIndex, isLastStep, onCodeGenerated, apiKeys, addToast]);

  const handleStepSkip = useCallback((stepId: StepId) => {
    const p = projectRef.current;
    if (!p || !canSkipStep(stepId)) return;
    const updated = markStepSkipped(p, stepId);
    setProject(updated);
    addToast(`Step "${stepId}" skipped`, "info");
    if (currentStepIndex < totalSteps - 1) {
      const nextIndex = currentStepIndex + 1;
      setCurrentStepIndex(nextIndex);
      setProject(setCurrentStep(updated, nextIndex));
    }
  }, [currentStepIndex, totalSteps, addToast]);

  const StepComponent = STEP_COMPONENTS[currentStepId as CoreStepId];

  return (
    <>
      <ToastContainer toasts={toasts} onRemove={removeToast} />
      {showConfetti && <Confetti count={60} />}
      <div className="flex flex-row h-full w-full" style={{ background: "var(--bg-primary)", border: "1px solid var(--border-default)", borderRadius: "var(--radius-lg)", overflow: "hidden" }}>
        <WizardNav
          project={project}
          currentStepIndex={currentStepIndex}
          visibleSteps={visibleSteps}
          onStepClick={handleStepClick}
          onToggleAdvanced={handleToggleAdvanced}
          showAdvanced={showAdvanced}
        />

        <div className="flex-1 flex flex-col overflow-hidden" style={{ minWidth: 0 }}>
          <div className="px-3 py-2 border-b flex items-center justify-between flex-shrink-0" style={{ borderColor: "var(--border-subtle)", background: "var(--bg-surface)" }}>
            <div className="flex items-center gap-2">
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.2 }}
              >
                <Sparkles size={20} style={{ color: "var(--brand)" }} />
              </motion.div>
              <div>
                <h1 className="font-semibold" style={{ color: "var(--text-primary)" }}>{project.name}</h1>
                <p className="text-xs" style={{ color: "var(--text-muted)" }}>{project.description}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-xs font-medium" style={{ background: "var(--accent-light)", color: "var(--brand)" }}>
                  Step {currentStepNumber} of {totalSteps}
                </span>
                <ProgressRing progress={progress} size={36} strokeWidth={3} />
              </div>
            </div>
            <div className="flex items-center gap-2">
              {showAdvanced && <span className="text-xs px-2 py-0.5 rounded bg-[var(--warning-bg)] text-[var(--warning-text)]">Advanced Mode</span>}
              <button onClick={onClose} className="btn-ghost btn-icon-sm" title="Close">
                <X size={16} />
              </button>
            </div>
          </div>

          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 flex flex-col overflow-y-auto p-3 md:p-4" style={{ minHeight: 0 }}>
              <AnimatePresence mode="wait">
                {StepComponent ? (
                  <StepTransition isActive={true} direction={currentStepIndex > (projectRef.current?.currentStep || 0) ? "forward" : "backward"}>
                    <FadeIn delay={0.1}>
                      <StepComponent
                        project={project}
                        onSave={handleStepSave}
                        onComplete={handleStepComplete}
                        onSkip={handleStepSkip}
                      />
                    </FadeIn>
                  </StepTransition>
                ) : (
                  <div className="flex-1 flex items-center justify-center">
                    <div className="text-center p-8" style={{ color: "var(--text-muted)" }}>
                      <AlertCircle size={48} className="mb-4 opacity-50" />
                      <p className="text-lg font-medium mb-2" style={{ color: "var(--text-primary)" }}>Advanced Step: {currentStepId}</p>
                      <p className="text-sm mb-4">Advanced step components coming soon.</p>
                      <div className="flex gap-2 justify-center">
                        <button onClick={() => handleStepSkip(currentStepId)} className="btn-secondary text-sm" disabled={!canSkipStep(currentStepId)}>
                          <X size={14} className="mr-1" /> Skip
                        </button>
                        <button onClick={() => handleStepComplete(currentStepId)} className="btn-primary text-sm">
                          <Check size={14} className="mr-1" /> Mark Complete
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="px-3 py-2 border-t flex items-center justify-between flex-shrink-0 gap-2" style={{ borderColor: "var(--border-subtle)", background: "var(--bg-surface)" }}>
            <div className="flex items-center gap-2">
              <motion.button
                onClick={() => handleStepClick(currentStepIndex - 1)}
                disabled={currentStepIndex === 0}
                className="btn-secondary text-sm px-3 py-1.5 gap-1.5"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <ChevronLeft size={14} /> Back
              </motion.button>
              {isLastStep ? (
                <motion.button
                  onClick={() => handleStepComplete(currentStepId)}
                  className="btn-primary text-sm px-3 py-1.5 gap-1.5"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Check size={14} className="mr-1" /> Complete & Generate
                </motion.button>
              ) : (
                <motion.button
                  onClick={() => handleStepClick(currentStepIndex + 1)}
                  className="btn-primary text-sm px-3 py-1.5 gap-1.5"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Next <ChevronRight size={14} />
                </motion.button>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
