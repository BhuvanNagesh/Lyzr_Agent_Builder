"use client";

import {
  AgentProject,
  createEmptyProject,
  DEFAULT_STEP_DATA,
  StepId,
  StepData,
  CORE_STEPS,
  ADVANCED_STEPS,
  type CoreStepId,
  type AdvancedStepId,
} from "./types";

const PROJECT_PREFIX = "hidevs_wizard_project_";
const REGISTRY_KEY = "hidevs_wizard_registry";

interface ProjectRegistryEntry {
  id: string;
  name: string;
  description: string;
  updatedAt: string;
  currentStep: number;
}

function getRegistry(): ProjectRegistryEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(REGISTRY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveRegistry(registry: ProjectRegistryEntry[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(REGISTRY_KEY, JSON.stringify(registry));
  } catch { }
}

export function createProject(name: string, description: string, targetUsers: string): AgentProject {
  const project = createEmptyProject(name, description, targetUsers);
  saveProject(project);
  return project;
}

export function saveProject(project: AgentProject): void {
  if (typeof window === "undefined") return;
  project.updatedAt = new Date().toISOString();
  try {
    localStorage.setItem(`${PROJECT_PREFIX}${project.id}`, JSON.stringify(project));
    const registry = getRegistry();
    const idx = registry.findIndex(p => p.id === project.id);
    const entry: ProjectRegistryEntry = {
      id: project.id,
      name: project.name,
      description: project.description,
      updatedAt: project.updatedAt,
      currentStep: project.currentStep,
    };
    if (idx >= 0) registry[idx] = entry;
    else registry.unshift(entry);
    saveRegistry(registry);
  } catch { }
}

export function loadProject(id: string): AgentProject | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(`${PROJECT_PREFIX}${id}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function listProjects(): AgentProject[] {
  if (typeof window === "undefined") return [];
  try {
    return Object.keys(localStorage)
      .filter(k => k.startsWith(PROJECT_PREFIX))
      .map(k => JSON.parse(localStorage.getItem(k)!))
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  } catch {
    return [];
  }
}

export function deleteProject(id: string): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(`${PROJECT_PREFIX}${id}`);
    const registry = getRegistry().filter(p => p.id !== id);
    saveRegistry(registry);
  } catch { }
}

export function updateStepData(project: AgentProject, stepId: StepId, data: Partial<StepData>): AgentProject {
  const updated = { ...project, steps: { ...project.steps } };
  updated.steps[stepId] = { ...updated.steps[stepId], ...data, updatedAt: new Date().toISOString() };
  updated.updatedAt = new Date().toISOString();
  saveProject(updated);
  return updated;
}

export function markStepCompleted(project: AgentProject, stepId: StepId): AgentProject {
  return updateStepData(project, stepId, { completed: true, skipped: false });
}

export function markStepSkipped(project: AgentProject, stepId: StepId): AgentProject {
  return updateStepData(project, stepId, { completed: false, skipped: true });
}

export function setCurrentStep(project: AgentProject, stepIndex: number): AgentProject {
  const updated = { ...project, currentStep: stepIndex, updatedAt: new Date().toISOString() };
  saveProject(updated);
  return updated;
}

export function toggleAdvanced(project: AgentProject, show: boolean): AgentProject {
  const updated = { ...project, showAdvanced: show, updatedAt: new Date().toISOString() };
  saveProject(updated);
  return updated;
}

const CORE_STEP_IDS = [
  "requirements", "architecture", "persona", "model", "knowledge",
  "memory", "tools", "contexts", "guardrails",
  "structuredOutput", "fileOutput", "streaming", "evaluation"
] as const satisfies readonly CoreStepId[];

const ADVANCED_STEP_IDS = [
  "promptEngineering", "decisionEngine", "workflow", "planning", "multiAgent",
  "humanApproval", "monitoring", "continuousImprovement"
] as const satisfies readonly AdvancedStepId[];

export function getVisibleSteps(project: AgentProject): StepId[] {
  const core = Object.keys(DEFAULT_STEP_DATA).filter(k => CORE_STEP_IDS.includes(k as CoreStepId)) as StepId[];
  if (project.showAdvanced) {
    return [...core, ...ADVANCED_STEP_IDS];
  }
  return core;
}

export function canSkipStep(stepId: StepId): boolean {
  return stepId !== "requirements" && stepId !== "architecture";
}

export function getStepTitle(stepId: StepId): string {
  const all = [...CORE_STEPS, ...ADVANCED_STEPS];
  return all.find(s => s.id === stepId)?.title ?? stepId;
}

export function getStepDescription(stepId: StepId): string {
  const all = [...CORE_STEPS, ...ADVANCED_STEPS];
  return all.find(s => s.id === stepId)?.description ?? "";
}

export function getStepIcon(stepId: StepId): string {
  const all = [...CORE_STEPS, ...ADVANCED_STEPS];
  return all.find(s => s.id === stepId)?.icon ?? "📄";
}