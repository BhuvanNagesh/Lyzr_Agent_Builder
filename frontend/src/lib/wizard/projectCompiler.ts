import { type AgentProject, type StepId } from "./types";
import { getStepConfig } from "./wizardStepsConfig";
import { ApiKeyItem } from "@/components/ApiKeyManager";

/** Strip full-line Python comments so helper functions never match commented-out code. */
function stripComments(code: string): string {
  return code.replace(/^\s*#.*$/gm, '');
}

/** Extract function names from Python `def` statements. */
function extractFunctionNames(code: string): string[] {
  const names: string[] = [];
  const re = /^\s*(?:async\s+)?def\s+(\w+)\s*\(/gm;
  let match: RegExpExecArray | null;
  while ((match = re.exec(code)) !== null) {
    names.push(match[1]);
  }
  return names;
}

/** Extract variable names assigned with `studio.create_context(...)`. */
function extractContextVars(code: string): string[] {
  const names: string[] = [];
  const re = /^\s*(\w+)\s*=\s*studio\.create_context\s*\(/gm;
  let match: RegExpExecArray | null;
  while ((match = re.exec(code)) !== null) {
    names.push(match[1]);
  }
  return names;
}

/** Extract all variable names assigned to `studio.create_knowledge_base(...)`. */
function extractKbVar(code: string): string {
  const re = /^\s*(\w+)\s*=\s*studio\.create_knowledge_base\s*\(/gm;
  const names: string[] = [];
  let match: RegExpExecArray | null;
  while ((match = re.exec(code)) !== null) {
    names.push(match[1]);
  }
  return names.length > 0 ? names.join(", ") : "kb";
}

/** Extract the variable name assigned to `studio.create_rai_policy(...)`. */
function extractPolicyVar(code: string): string {
  const re = /^\s*(\w+)\s*=\s*studio\.create_rai_policy\s*\(/m;
  const match = code.match(re);
  return match ? match[1] : "policy";
}

/** Extract the Pydantic model class name for structured output. */
function extractStructuredOutputModel(code: string): string | null {
  const re = /class\s+(\w+)\s*\(\s*BaseModel\s*\):/m;
  const match = code.match(re);
  return match ? match[1] : null;
}

/** Check if file_output is enabled in step code. */
function hasFileOutput(code: string): boolean {
  return /file_output\s*=\s*True/.test(stripComments(code));
}

/** Check if image_model is set in step code. */
function extractImageModel(code: string): string | null {
  const m = stripComments(code).match(/image_model\s*=\s*(\w+\.\w+)/);
  return m ? m[1] : null;
}

/** Check if streaming is enabled in step code. */
function hasStreaming(code: string): boolean {
  return /stream\s*=\s*True/.test(stripComments(code));
}

/** Check if reflection is enabled. */
function hasReflection(code: string): boolean {
  return /reflection\s*=\s*True|\.enable_reflection\(\)/.test(stripComments(code));
}

/** Check if bias_check is enabled. */
function hasBiasCheck(code: string): boolean {
  return /bias_check\s*=\s*True|\.enable_bias_check\(\)/.test(stripComments(code));
}

/** Check if llm_judge is enabled. */
function hasLlmJudge(code: string): boolean {
  return /llm_judge\s*=\s*True|\.enable_llm_judge\(\)/.test(stripComments(code));
}

/** Extract groundedness_facts array. */
function extractGroundednessFacts(code: string): string | null {
  const re = /groundedness_facts\s*=\s*(\[[\s\S]*?\])/;
  const match = stripComments(code).match(re);
  return match ? match[1] : null;
}

export function compileProjectToNativeADK(project: AgentProject, apiKeys?: ApiKeyItem[]): string {
  const name = project.name || "Agent";
  const s = project.steps;

  const stepCode = (stepId: string) => {
    const raw = s[stepId as StepId]?.data?.rawCode;
    if (raw && raw.trim()) return raw;
    const cfg = getStepConfig(stepId as any);
    return cfg?.codeTemplate ?? "";
  };

  const lines: string[] = [];

  // ---------------------------------------------------------------
  // Header
  // ---------------------------------------------------------------
  lines.push("# ============================================================");
  lines.push(`# HiDevs Agent Project — Native Lyzr ADK`);
  lines.push(`# Project: ${name}`);
  lines.push("# Generated from wizard — editable Python");
  lines.push("# ============================================================");
  lines.push("");

  // ---------------------------------------------------------------
  // Imports
  // ---------------------------------------------------------------
  lines.push("import os");
  lines.push("from lyzr import Studio");
  lines.push("from lyzr.rai import PIIType, PIIAction, SecretsAction");
  lines.push("from lyzr.image_models import DallE, Gemini");
  lines.push("from pydantic import BaseModel, Field");
  lines.push("from typing import Optional, List, Dict, Any");
  lines.push("from enum import Enum");
  lines.push("");

  // ---------------------------------------------------------------
  // Environment — inject all saved API keys
  // ---------------------------------------------------------------
  lines.push("# ---------------------------------------------------------");
  lines.push("# Environment & Studio");
  lines.push("# ---------------------------------------------------------");

  if (apiKeys && apiKeys.length > 0) {
    for (const item of apiKeys) {
      if (item.keyValue && item.keyValue.trim()) {
        const val = JSON.stringify(item.keyValue.trim());
        lines.push(`os.environ[${JSON.stringify(item.keyName)}] = os.getenv(${JSON.stringify(item.keyName)}, ${val})`);
      }
    }
  } else {
    lines.push(`os.environ["LYZR_API_KEY"] = os.getenv("LYZR_API_KEY", "<YOUR_LYZR_API_KEY>")`);
    lines.push(`os.environ["OPENAI_API_KEY"] = os.getenv("OPENAI_API_KEY", "<YOUR_OPENAI_API_KEY>")`);
    lines.push(`os.environ["ANTHROPIC_API_KEY"] = os.getenv("ANTHROPIC_API_KEY", "<YOUR_ANTHROPIC_API_KEY>")`);
    lines.push(`os.environ["GEMINI_API_KEY"] = os.getenv("GEMINI_API_KEY", "<YOUR_GEMINI_API_KEY>")`);
  }
  lines.push("");
  lines.push(`studio = Studio(api_key=os.environ.get("LYZR_API_KEY"))`);
  lines.push("");

  // ---------------------------------------------------------------
  // Step code blocks (verbatim)
  // ---------------------------------------------------------------
  const stepDefs: [string, string][] = [
    ["Requirements", stepCode("requirements")],
    ["Provider & Model", stepCode("architecture")],
    ["Persona", stepCode("persona")],
    ["Model Parameters", stepCode("model")],
    ["Knowledge Base (RAG)", stepCode("knowledge")],
    ["Memory", stepCode("memory")],
    ["Tools", stepCode("tools")],
    ["Contexts", stepCode("contexts")],
    ["Guardrails (RAI)", stepCode("guardrails")],
    ["Structured Output", stepCode("structuredOutput")],
    ["File & Image Output", stepCode("fileOutput")],
    ["Streaming", stepCode("streaming")],
    ["Evaluation", stepCode("evaluation")],
  ];

  for (const [label, raw] of stepDefs) {
    if (raw && raw.trim()) {
      lines.push("# ---------------------------------------------------------");
      lines.push(`# ${label}`);
      lines.push("# ---------------------------------------------------------");
      lines.push("");
      lines.push(raw.trim());
      lines.push("");
    }
  }

  // ---------------------------------------------------------------
  // Agent Creation
  // ---------------------------------------------------------------
  const hasArch = stepCode("architecture").trim() !== "";
  const hasPersona = stepCode("persona").trim() !== "";
  const hasModel = stepCode("model").trim() !== "";
  const hasMemory = stepCode("memory").trim() !== "";
  const hasContexts = stepCode("contexts").trim() !== "";
  const hasGuardrails = stepCode("guardrails").trim() !== "";
  const hasTools = stepCode("tools").trim() !== "";
  const hasKnowledge = stepCode("knowledge").trim() !== "";
  const hasStructuredOutput = stepCode("structuredOutput").trim() !== "";
  const fileOutputCode = stepCode("fileOutput");
  const hasFileOutputStep = fileOutputCode.trim() !== "";
  const hasStreaming = stepCode("streaming").trim() !== "";
  const hasEvaluation = stepCode("evaluation").trim() !== "";

  lines.push("# ============================================================");
  lines.push("# Agent Creation");
  lines.push("# ============================================================");
  lines.push("");

  const agentKwargs: string[] = ["    name=AGENT_NAME,"];
  if (hasArch) agentKwargs.push("    provider=PROVIDER,");
  if (hasPersona) {
    agentKwargs.push("    role=ROLE,");
    agentKwargs.push("    goal=GOAL,");
    agentKwargs.push("    instructions=INSTRUCTIONS,");
  }
  if (hasModel) {
    agentKwargs.push("    temperature=TEMPERATURE,");
    agentKwargs.push("    top_p=TOP_P,");
  }
  if (hasMemory) agentKwargs.push("    memory=MEMORY_MESSAGES,");

  const ctxVars = extractContextVars(stepCode("contexts"));
  if (ctxVars.length > 0) {
    agentKwargs.push("    contexts=[" + ctxVars.join(", ") + "],");
  }

  if (hasGuardrails) {
    const policyVar = extractPolicyVar(stepCode("guardrails"));
    agentKwargs.push(`    rai_policy=${policyVar},`);
  }

  if (hasStructuredOutput) {
    const modelName = extractStructuredOutputModel(stepCode("structuredOutput"));
    if (modelName) {
      agentKwargs.push(`    response_model=${modelName},`);
    }
  }

  if (hasFileOutputStep) {
    const fileOutCode = stepCode("fileOutput");
    if (hasFileOutput(fileOutCode)) {
      agentKwargs.push("    file_output=True,");
    }
    const imgModel = extractImageModel(fileOutCode);
    if (imgModel) {
      agentKwargs.push(`    image_model=${imgModel},`);
    }
  }

  if (hasStreaming) {
    // streaming is handled in the run call
  }

  if (hasEvaluation) {
    const evalCode = stepCode("evaluation");
    if (hasReflection(evalCode)) agentKwargs.push("    reflection=True,");
    if (hasBiasCheck(evalCode)) agentKwargs.push("    bias_check=True,");
    if (hasLlmJudge(evalCode)) agentKwargs.push("    llm_judge=True,");
    const grounded = extractGroundednessFacts(evalCode);
    if (grounded) {
      agentKwargs.push(`    groundedness_facts=${grounded},`);
    }
  }

  lines.push("agent = studio.create_agent(");
  lines.push(agentKwargs.join("\n"));
  lines.push(")");
  lines.push("");

  // ---------------------------------------------------------------
  // Tools
  // ---------------------------------------------------------------
  if (hasTools) {
    const toolFuncs = extractFunctionNames(stepCode("tools"));
    if (toolFuncs.length > 0) {
      lines.push("# Add tools");
      for (const funcName of toolFuncs) {
        lines.push(`agent.add_tool(${funcName})`);
      }
      lines.push("");
    }
  }

  // ---------------------------------------------------------------
  // Test execution
  // ---------------------------------------------------------------
  lines.push("# Test agent execution");
  const kbVar = extractKbVar(stepCode("knowledge"));
  const runArgs: string[] = ['    "Analyze the request and provide a detailed response.",'];

  if (hasKnowledge) {
    runArgs.push(`    knowledge_bases=[${kbVar}],`);
  }
  if (hasStreaming) {
    runArgs.push("    stream=True,");
  }

  if (runArgs.length > 1) {
    lines.push("response = agent.run(");
    lines.push(runArgs.join("\n"));
    lines.push(")");
  } else {
    lines.push(`response = agent.run(${runArgs[0]})`);
  }

  if (hasStructuredOutput) {
    lines.push("# Structured output access");
    lines.push("if hasattr(response, 'structured_output'):");
    lines.push("    print(response.structured_output)");
    lines.push("else:");
    lines.push("    print(response.response)");
  } else {
    lines.push("print(response.response)");
  }

  return lines.join("\n");
}