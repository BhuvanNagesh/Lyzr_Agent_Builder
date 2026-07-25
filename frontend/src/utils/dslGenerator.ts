import { AgentConfig } from "@/components/VisualBuilder";
import { ApiKeyItem } from "@/components/ApiKeyManager";

export function generatePythonDSL(config: AgentConfig, apiKeys?: ApiKeyItem[]): string {
  const providerPrefix = config.provider === "gemini" ? "google" : config.provider || "openai";
  const modelProvider = `${providerPrefix}/${config.modelName || "gpt-4o"}`;
  const lyzrApiKey = apiKeys?.find(k => k.id === "lyzr")?.keyValue?.trim() || "<YOUR_LYZR_API_KEY>";

  const toolsFormatted = JSON.stringify(
    config.tools.map((t) => ({ name: t, enabled: true })),
    null,
    4
  );

  const guardrailsFormatted = JSON.stringify(config.guardrails, null, 4);

  // Generate dynamic os.environ lines for all configured provider keys
  const envLines = (apiKeys && apiKeys.length > 0)
    ? apiKeys.map((item) => {
        const val = item.keyValue.trim() ? JSON.stringify(item.keyValue.trim()) : `"<YOUR_${item.keyName}>"`;
        return `os.environ[${JSON.stringify(item.keyName)}] = os.getenv(${JSON.stringify(item.keyName)}, ${val})`;
      }).join("\n")
    : `# Set your model provider API keys below or load from a .env file
os.environ["LYZR_API_KEY"] = os.getenv("LYZR_API_KEY", "<YOUR_LYZR_API_KEY>")
os.environ["OPENAI_API_KEY"] = os.getenv("OPENAI_API_KEY", "<YOUR_OPENAI_API_KEY>")
os.environ["GEMINI_API_KEY"] = os.getenv("GEMINI_API_KEY", "<YOUR_GEMINI_API_KEY>")`;

  return `# =========================================================
# HiDevs Agent Builder - Powered by Lyzr ADK Python SDK
# Specification: 19-Phase Agent-Building Lifecycle (Summary_New.md)
# =========================================================

import os
from lyzr_adk import Studio

# ---------------------------------------------------------
# Environment Variables & LLM Provider API Keys
# ---------------------------------------------------------
${envLines}

# ---------------------------------------------------------
# Phase 1: Requirement Analysis & General Info
# ---------------------------------------------------------
REQUIREMENTS = {
    "agent_name": ${JSON.stringify(config.agentName)},
    "purpose": ${JSON.stringify(config.goal)},
    "target_users": ${JSON.stringify([`${config.agentName} Users`, "System Administrators"])},
    "inputs_description": "User prompts, text documents, structured JSON",
    "outputs_description": ${JSON.stringify(config.outputFormat || "markdown")}
}

# ---------------------------------------------------------
# Phase 2: Agent Architecture Type
# ---------------------------------------------------------
AGENT_TYPES = ${JSON.stringify(config.agentTypes)} # Simple Chat, RAG, Tool Agent, Multi-Agent

# ---------------------------------------------------------
# Phase 3: Define Inputs and Outputs
# ---------------------------------------------------------
INPUTS = ${JSON.stringify(config.tools.length > 0 ? ["text", "documents", "structured_json"] : ["text"])}
OUTPUT_FORMAT = ${JSON.stringify(config.outputFormat || "markdown")}

# ---------------------------------------------------------
# Phase 4 & Phase 5: Persona & Prompt Engineering
# ---------------------------------------------------------
ROLE = ${JSON.stringify(config.role)}
GOAL = ${JSON.stringify(config.goal)}
CONFIDENCE_THRESHOLD = ${config.confidenceThreshold || 70}

INSTRUCTIONS = """
${config.instructions.trim()}
"""

# ---------------------------------------------------------
# Phase 6: Choose Model
# ---------------------------------------------------------
MODEL = {
    "provider": ${JSON.stringify(config.provider)},
    "name": ${JSON.stringify(config.modelName)},
    "temperature": ${config.temperature}
}

# ---------------------------------------------------------
# Phase 7: Connect Knowledge Sources (RAG)
# ---------------------------------------------------------
KNOWLEDGE_BASE = {
    "enabled": ${config.tools.some(t => t.includes("retriever") || t.includes("qdrant") || t.includes("pdf")) ? "True" : "False"},
    "sources": ${JSON.stringify(config.tools.filter(t => t.includes("retriever") || t.includes("qdrant") || t.includes("pdf")))}
}

# ---------------------------------------------------------
# Phase 8: Add Memory
# ---------------------------------------------------------
MEMORY = {
    "enabled": ${config.memoryEnabled ? "True" : "False"},
    "short_term": ${config.shortTermMemory ? "True" : "False"},
    "long_term": ${config.longTermMemory ? "True" : "False"},
    "types": ["short_term", "semantic"]
}

# ---------------------------------------------------------
# Phase 9: Add Tools
# ---------------------------------------------------------
TOOLS = ${toolsFormatted}

# ---------------------------------------------------------
# Phase 10: Decision Engine (Boilerplate - disabled by default)
# ---------------------------------------------------------
DECISION_ENGINE = {
    "enabled": False,
    "reasoning_loop": "react", # react, plan_and_execute, direct
    "max_reasoning_steps": 5,
    "fallback_strategy": "ask_user"
}

# ---------------------------------------------------------
# Phase 11: Workflow Design (Boilerplate - disabled by default)
# ---------------------------------------------------------
WORKFLOW = {
    "enabled": False,
    "pipeline": [
        "input_validation",
        "safety_check",
        "retrieve_knowledge",
        "execute_tools",
        "reasoning",
        "generate_response"
    ]
}

# ---------------------------------------------------------
# Phase 12: Add Guardrails
# ---------------------------------------------------------
GUARDRAILS = ${guardrailsFormatted}

# ---------------------------------------------------------
# Phase 13: Planning Module (Boilerplate - disabled by default)
# ---------------------------------------------------------
PLANNING_MODULE = {
    "enabled": False,
    "plan_before_action": False,
    "max_sub_tasks": 10
}

# ---------------------------------------------------------
# Phase 14: Multi-Agent Collaboration (Boilerplate - disabled by default)
# ---------------------------------------------------------
MULTI_AGENT_COLLABORATION = {
    "enabled": False,
    "architecture": "hierarchical", # hierarchical, sequential, swarm
    "coordinator_role": "Coordinator Agent",
    "sub_agents": []
}

# ---------------------------------------------------------
# Phase 15: Human Approval (Boilerplate - disabled by default)
# ---------------------------------------------------------
HUMAN_APPROVAL = {
    "enabled": False,
    "require_approval_actions": [
        "send_email",
        "make_payment",
        "delete_record",
        "deploy_code"
    ]
}

# ---------------------------------------------------------
# Phase 16: Logging and Monitoring
# ---------------------------------------------------------
LOGGING_AND_MONITORING = {
    "enabled": True,
    "log_level": "INFO",
    "track_latency": True,
    "track_token_usage": True,
    "track_tool_calls": True
}

# ---------------------------------------------------------
# Phase 17: Evaluation Metrics
# ---------------------------------------------------------
EVALUATION = {
    "metrics": ["accuracy", "hallucination_rate", "latency_ms", "tool_success_rate"]
}

# ---------------------------------------------------------
# Phase 18: Deployment Target
# ---------------------------------------------------------
DEPLOYMENT = {
    "target": "web_application", # web_application, api, mobile_app, slack, teams
    "environment": "production"
}

# ---------------------------------------------------------
# Phase 19: Continuous Improvement (Boilerplate - disabled by default)
# ---------------------------------------------------------
CONTINUOUS_IMPROVEMENT = {
    "enabled": False,
    "feedback_loop": False,
    "auto_tune_prompts": False,
    "dataset_logging": False
}

# =========================================================
# Lyzr Studio Instantiation & Agent Runtime
# =========================================================

studio = Studio(api_key=${JSON.stringify(lyzrApiKey)})

agent = studio.create_agent(
    name=${JSON.stringify(config.agentName)},
    provider=${JSON.stringify(modelProvider)},
    role=ROLE,
    goal=GOAL,
    instructions=INSTRUCTIONS
)

# Test agent execution
response = agent.run("Analyze the request and provide a detailed response.")
print(response.response)
`;
}

export function validateAST(code: string): string | null {
  if (!code.trim()) {
    return "Configuration file cannot be empty.";
  }

  // Security check for dangerous arbitrary code execution
  const forbiddenPatterns = [
    { pattern: /\beval\s*\(/i, msg: "Arbitrary execution (`eval(...)`) is prohibited for security." },
    { pattern: /\bexec\s*\(/i, msg: "Arbitrary execution (`exec(...)`) is prohibited for security." },
  ];

  for (const { pattern, msg } of forbiddenPatterns) {
    if (pattern.test(code)) {
      return msg;
    }
  }

  // Ensure mandatory Lyzr ADK constructs exist
  if (!code.includes("lyzr_adk") && !code.includes("Studio")) {
    return "Missing Lyzr ADK import (`from lyzr_adk import Studio`).";
  }

  if (!code.includes("create_agent")) {
    return "Missing Lyzr Agent instantiation (`create_agent(...)`).";
  }

  return null;
}
