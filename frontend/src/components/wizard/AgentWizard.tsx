"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { ChevronLeft, ChevronRight, Sparkles, X, Check, AlertCircle, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { ApiKeyItem } from "@/components/ApiKeyManager";
import { WizardNav } from "./WizardNav";
import { ProjectCreateDialog } from "./ProjectCreateDialog";
import { compileProjectToNativeADK } from "@/lib/wizard/projectCompiler";
import { loadProject, updateStepData, markStepCompleted, markStepSkipped, setCurrentStep, toggleAdvanced, getVisibleSteps, canSkipStep } from "@/lib/wizard/projectStore";
import { CORE_STEPS as CORE_STEP_META, type CoreStepId, type StepId, type AgentProject } from "@/lib/wizard/types";
import { Step01Requirements } from "./steps/Step01Requirements";
import { Step02Architecture } from "./steps/Step02Architecture";
import { Step03Persona } from "./steps/Step03Persona";
import { Step04Model } from "./steps/Step04Model";
import { Step05Knowledge } from "./steps/Step05Knowledge";
import { Step06Memory } from "./steps/Step06Memory";
import { Step07Tools } from "./steps/Step07Tools";
import { Step08Contexts } from "./steps/Step08Contexts";
import { Step09Guardrails } from "./steps/Step09Guardrails";
import { Step10StructuredOutput } from "./steps/Step10StructuredOutput";
import { Step11FileOutput } from "./steps/Step11FileOutput";
import { Step12Streaming } from "./steps/Step12Streaming";
import { Step13Evaluation } from "./steps/Step13Evaluation";
import { ProgressRing, StepTransition, Toast, ToastContainer, FloatingAction, Confetti, StaggerContainer, StaggerItem, FadeIn } from "./WizardAnimations";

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

interface AgentWizardProps {
  isOpen: boolean;
  onClose: () => void;
  onCodeGenerated: (code: string) => void;
  initialProjectId?: string;
  apiKeys?: any[];
}

export function AgentWizard({ isOpen, onClose, onCodeGenerated, initialProjectId, apiKeys }: AgentWizardProps) {
  const [project, setProject] = useState<AgentProject | null>(null);
  const projectRef = useRef(project);
  projectRef.current = project;
  const [showCreateDialog, setShowCreateDialog] = useState(!initialProjectId);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [toasts, setToasts] = useState<Array<{ id: number; message: string; type: "success" | "error" | "info" | "warning" }>>([]);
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

  useEffect(() => {
    if (isOpen) {
      setShowCreateDialog(!initialProjectId && !project);
    } else {
      setShowCreateDialog(false);
      setProject(null);
    }
  }, [isOpen, initialProjectId, project]);

  useEffect(() => {
    if (initialProjectId) {
      const loaded = loadProject(initialProjectId);
      if (loaded) {
        setProject(loaded);
        setShowCreateDialog(false);
      } else {
        setProject(null);
        setShowCreateDialog(true);
      }
    }
  }, [initialProjectId]);

  useEffect(() => {
    if (project) {
      setCurrentStepIndex(project.currentStep);
      setShowAdvanced(project.showAdvanced);
    }
  }, [project]);

  const visibleSteps = project ? getVisibleSteps(project) : CORE_STEP_META.map(s => s.id);
  const currentStepId = visibleSteps[currentStepIndex];
  const totalSteps = visibleSteps.length;
  const currentStepNumber = currentStepIndex + 1;
  const isLastStep = currentStepIndex >= totalSteps - 1;
  const progress = ((currentStepIndex + 1) / totalSteps) * 100;

  const handleProjectCreated = useCallback((newProject: AgentProject) => {
    setProject(newProject);
    setShowCreateDialog(false);
    setCurrentStepIndex(0);
    addToast("Project created! Let's build your agent.", "success");
  }, [addToast]);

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
      onCodeGenerated(code);
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 3000);
      addToast("Agent generated successfully! 🎉", "success");
      onClose();
    } else {
      const nextIndex = currentStepIndex + 1;
      setCurrentStepIndex(nextIndex);
      setProject(setCurrentStep(updated, nextIndex));
    }
  }, [currentStepIndex, isLastStep, onCodeGenerated, onClose, apiKeys, addToast]);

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

  if (!isOpen) {
    return null;
  }

  if (!project) {
    return (
      <ProjectCreateDialog
        isOpen={showCreateDialog}
        onClose={() => setShowCreateDialog(false)}
        onProjectCreated={handleProjectCreated}
      />
    );
  }

  const StepComponent = STEP_COMPONENTS[currentStepId as CoreStepId];

  return (
    <>
      <ToastContainer toasts={toasts} onRemove={removeToast} />
      {showConfetti && <Confetti count={60} />}
      <FloatingAction position="bottom-right">
        <motion.button
          style={{
            width: 48,
            height: 48,
            borderRadius: "50%",
            background: "var(--brand)",
            color: "white",
            border: "none",
            boxShadow: "var(--shadow-lg)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
          }}
          whileHover={{ scale: 1.1, boxShadow: "var(--shadow-xl)" }}
          whileTap={{ scale: 0.9 }}
          title="Help & Shortcuts"
        >
          <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 16v-4" />
            <path d="M12 8h.01" />
          </svg>
        </motion.button>
      </FloatingAction>

      <Confetti count={showConfetti ? 60 : 0} />

      <div className="fixed inset-0 z-50 flex items-center justify-center" role="dialog" aria-modal="true" aria-labelledby="wizard-title">
        <motion.div
          className="absolute inset-0 bg-black/50"
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        />
        <motion.div
          className="relative w-full max-w-7xl h-[90vh] max-h-[90vh] bg-[var(--bg-primary)] border border-[var(--border-default)] rounded-xl shadow-2xl flex flex-row overflow-hidden"
          style={{ minWidth: '1000px' }}
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -20 }}
          transition={{ type: "spring", stiffness: 260, damping: 25 }}
        >
          <WizardNav
            project={project}
            currentStepIndex={currentStepIndex}
            visibleSteps={visibleSteps}
            onStepClick={handleStepClick}
            onToggleAdvanced={handleToggleAdvanced}
            showAdvanced={showAdvanced}
          />

          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="wizard-header px-3 py-2 border-b flex items-center justify-between flex-shrink-0" style={{ borderColor: "var(--border-subtle)", background: "var(--bg-surface)" }}>
              <div className="flex items-center gap-2">
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.2 }}
                >
                  <Sparkles size={20} style={{ color: "var(--brand)" }} />
                </motion.div>
                <div>
                  <h1 id="wizard-title" className="font-semibold" style={{ color: "var(--text-primary)" }}>{project.name}</h1>
                  <p className="text-xs" style={{ color: "var(--text-muted)" }}>{project.description}</p>
                </div>
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <ProgressRing progress={progress} size={40} strokeWidth={3} />
                  <span className="px-2 py-0.5 rounded text-xs font-medium" style={{ background: "var(--accent-light)", color: "var(--brand)" }}>
                    Step {currentStepNumber} of {totalSteps}
                  </span>
                </motion.div>
              </div>
              <div className="flex items-center gap-2">
                {showAdvanced && <motion.span
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="text-xs px-2 py-0.5 rounded bg-[var(--warning-bg)] text-[var(--warning-text)]"
                >
                  Advanced Mode
                </motion.span>}
              </div>
            </div>

            <div className="flex-1 flex flex-col overflow-hidden">
              <div className="wizard-content flex-1 flex flex-col overflow-y-auto p-3 md:p-4" style={{ minHeight: 0 }}>
                <AnimatePresence mode="wait">
                  {StepComponent ? (
                    <StepTransition isActive={true} direction={currentStepIndex > (projectRef.current?.currentStep || 0) ? "forward" : "backward"}>
                      <StaggerContainer stagger={0.06} delay={0.1}>
                        <StaggerItem>
                          <FadeIn delay={0.1}>
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                              <div>
                                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: "var(--text-primary)" }}>Step {currentStepNumber}: {currentStepId}</h3>
                              </div>
                              <ProgressRing progress={progress} size={36} strokeWidth={3} />
                            </div>
                          </FadeIn>
                        </StaggerItem>
                        <StaggerItem delay={0.1}>
                          <StepComponent
                            project={project}
                            onSave={handleStepSave}
                            onComplete={handleStepComplete}
                            onSkip={handleStepSkip}
                          />
                        </StaggerItem>
                      </StaggerContainer>
                    </StepTransition>
                  ) : (
                    <div className="flex-1 flex items-center justify-center">
                      <div className="text-center p-8" style={{ color: "var(--text-muted)" }}>
                        <AlertCircle size={48} className="mb-4 opacity-50" />
                        <p className="text-lg font-medium mb-2" style={{ color: "var(--text-primary)" }}>
                          Advanced Step: {currentStepId}
                        </p>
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

            <div className="wizard-footer px-3 py-2 border-t flex items-center justify-between flex-shrink-0 gap-2" style={{ borderColor: "var(--border-subtle)", background: "var(--bg-surface)" }}>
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
                    <Check size={14} className="mr-1" /> Complete & Continue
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
              <div className="flex items-center gap-2">
                <motion.button
                  onClick={onClose}
                  className="btn-ghost text-sm px-3 py-1.5"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Close Wizard
                </motion.button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </>
  );
}