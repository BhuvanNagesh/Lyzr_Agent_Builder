export type CoreStepId =
  | "requirements"
  | "architecture"
  | "persona"
  | "model"
  | "knowledge"
  | "memory"
  | "tools"
  | "contexts"
  | "guardrails"
  | "structuredOutput"
  | "fileOutput"
  | "streaming"
  | "evaluation";

export type AdvancedStepId =
  | "promptEngineering"
  | "decisionEngine"
  | "workflow"
  | "planning"
  | "multiAgent"
  | "humanApproval"
  | "monitoring"
  | "continuousImprovement";

export type StepId = CoreStepId | AdvancedStepId;

export const CORE_STEPS: { id: CoreStepId; title: string; description: string; icon: string }[] = [
  {
    id: "requirements",
    title: "Requirements",
    description: "Set agent name, description, and purpose",
    icon: "📋",
  },
  {
    id: "architecture",
    title: "Provider & Model",
    description: "Select LLM provider and model (e.g., gpt-4o, claude-sonnet-4.5)",
    icon: "🏗️",
  },
  {
    id: "persona",
    title: "Persona",
    description: "Define role, goal, and behavior instructions (system prompt)",
    icon: "🎭",
  },
  {
    id: "model",
    title: "Model Parameters",
    description: "Set temperature, top_p, and advanced model parameters",
    icon: "🧠",
  },
  {
    id: "knowledge",
    title: "Knowledge Base (RAG)",
    description: "Create knowledge base and add documents, websites, or text",
    icon: "📚",
  },
  {
    id: "memory",
    title: "Memory",
    description: "Enable conversation memory with configurable message count",
    icon: "🧠",
  },
  {
    id: "tools",
    title: "Tools",
    description: "Add Python functions the agent can call with auto-inferred schemas",
    icon: "🔧",
  },
  {
    id: "contexts",
    title: "Contexts",
    description: "Inject persistent background information into every conversation",
    icon: "📄",
  },
  {
    id: "guardrails",
    title: "Guardrails (RAI)",
    description: "Add safety: toxicity, PII, prompt injection, topic control",
    icon: "🛡️",
  },
  {
    id: "structuredOutput",
    title: "Structured Output",
    description: "Define Pydantic models for type-safe agent responses",
    icon: "📐",
  },
  {
    id: "fileOutput",
    title: "File & Image Output",
    description: "Enable PDF, DOCX, CSV generation and DALL-E/Gemini image creation",
    icon: "📁",
  },
  {
    id: "streaming",
    title: "Streaming",
    description: "Enable real-time chunked responses for chat UIs",
    icon: "🌊",
  },
  {
    id: "evaluation",
    title: "Evaluation",
    description: "Configure reflection, bias check, LLM judge, and groundedness",
    icon: "📈",
  },
];

export const ADVANCED_STEPS: { id: AdvancedStepId; title: string; description: string; icon: string }[] = [
  { id: "promptEngineering", title: "Prompt Engineering", description: "Few-shot examples, chain-of-thought, output formatting", icon: "✍️" },
  { id: "decisionEngine", title: "Decision Engine", description: "Reasoning loop: react, plan_and_execute, or direct", icon: "🔄" },
  { id: "workflow", title: "Workflow Design", description: "Execution pipeline: validate → safety → retrieve → tools → reason → respond", icon: "⚙️" },
  { id: "planning", title: "Planning Module", description: "Plan before acting, max sub-tasks, replan on failure", icon: "📝" },
  { id: "multiAgent", title: "Multi-Agent", description: "Hierarchical/sequential/swarm with sub-agent specs", icon: "🤝" },
  { id: "humanApproval", title: "Human Approval", description: "Require approval for sensitive actions (email, payment, delete)", icon: "✋" },
  { id: "monitoring", title: "Monitoring & Logging", description: "Log prompts, tool calls, latency, token usage, errors", icon: "📊" },
  { id: "continuousImprovement", title: "Continuous Improvement", description: "Feedback loop, auto-tune prompts, dataset logging", icon: "🔁" },
];

export interface StepData {
  completed: boolean;
  skipped: boolean;
  data: Record<string, any>;
  updatedAt: string;
}

export interface AgentProject {
  id: string;
  name: string;
  description: string;
  targetUsers: string;
  createdAt: string;
  updatedAt: string;
  currentStep: number;
  steps: Record<StepId, StepData>;
  showAdvanced: boolean;
}

export const DEFAULT_STEP_DATA: Record<StepId, StepData> = {
  requirements: { completed: false, skipped: false, data: {}, updatedAt: "" },
  architecture: { completed: false, skipped: false, data: { provider: "gpt-4o" }, updatedAt: "" },
  persona: { completed: false, skipped: false, data: {}, updatedAt: "" },
  model: { completed: false, skipped: false, data: { temperature: 0.7, top_p: 0.9 }, updatedAt: "" },
  knowledge: { completed: false, skipped: false, data: { enabled: false }, updatedAt: "" },
  memory: { completed: false, skipped: false, data: { enabled: false }, updatedAt: "" },
  tools: { completed: false, skipped: false, data: { tools: [] }, updatedAt: "" },
  contexts: { completed: false, skipped: false, data: { contexts: [] }, updatedAt: "" },
  guardrails: { completed: false, skipped: false, data: { enabled: false }, updatedAt: "" },
  structuredOutput: { completed: false, skipped: false, data: { enabled: false }, updatedAt: "" },
  fileOutput: { completed: false, skipped: false, data: { enabled: false }, updatedAt: "" },
  streaming: { completed: false, skipped: false, data: { enabled: false }, updatedAt: "" },
  evaluation: { completed: false, skipped: false, data: { enabled: false }, updatedAt: "" },
  promptEngineering: { completed: false, skipped: true, data: {}, updatedAt: "" },
  decisionEngine: { completed: false, skipped: true, data: {}, updatedAt: "" },
  workflow: { completed: false, skipped: true, data: {}, updatedAt: "" },
  planning: { completed: false, skipped: true, data: {}, updatedAt: "" },
  multiAgent: { completed: false, skipped: true, data: {}, updatedAt: "" },
  humanApproval: { completed: false, skipped: true, data: {}, updatedAt: "" },
  monitoring: { completed: false, skipped: true, data: {}, updatedAt: "" },
  continuousImprovement: { completed: false, skipped: true, data: {}, updatedAt: "" },
};

export function createEmptyProject(name: string, description: string, targetUsers: string): AgentProject {
  const now = new Date().toISOString();
  const id = `proj_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  return {
    id,
    name,
    description,
    targetUsers,
    createdAt: now,
    updatedAt: now,
    currentStep: 0,
    steps: { ...DEFAULT_STEP_DATA },
    showAdvanced: false,
  };
}

export const PROVIDERS = [
  { id: "openai", name: "OpenAI", models: ["gpt-4o", "gpt-4o-mini", "gpt-4.1", "gpt-5", "gpt-5-mini", "o3", "o4-mini"] },
  { id: "anthropic", name: "Anthropic", models: ["claude-sonnet-4.5", "claude-opus-4.5", "claude-3.7-sonnet", "claude-3.5-haiku"] },
  { id: "google", name: "Google", models: ["gemini-2.0-flash", "gemini-2.5-pro", "gemini-2.5-flash", "gemini-3-pro-preview"] },
  { id: "groq", name: "Groq", models: ["llama-3.3-70b-versatile", "llama-4-maverick-17b-128e-instruct", "gpt-oss-120b", "kimi-k2-instruct"] },
  { id: "perplexity", name: "Perplexity", models: ["sonar", "sonar-pro", "sonar-reasoning-pro", "sonar-deep-research"] },
  { id: "aws-bedrock", name: "AWS Bedrock", models: ["amazon.nova-pro-v1:0", "anthropic.claude-3-7-sonnet-20250219-v1:0", "meta.llama3-3-70b-instruct-v1:0", "mistral.mistral-large-2402-v1:0"] },
] as const;

export const VECTOR_STORES = [
  { id: "qdrant", name: "Qdrant", description: "High-performance, default" },
  { id: "weaviate", name: "Weaviate", description: "Open-source, GraphQL API" },
  { id: "pg_vector", name: "PG Vector", description: "PostgreSQL with vector extension" },
  { id: "milvus", name: "Milvus", description: "Scalable, cloud-native" },
  { id: "neptune", name: "Neptune", description: "Amazon Neptune" },
] as const;

export type VectorStore = (typeof VECTOR_STORES)[number]["id"];

export const EMBEDDING_MODELS = [
  "text-embedding-3-large",
  "text-embedding-3-small",
  "text-embedding-ada-002",
  "gemini-embedding-001",
] as const;

export type EmbeddingModel = (typeof EMBEDDING_MODELS)[number];

export const PII_TYPES = [
  "CREDIT_CARD", "EMAIL", "PHONE", "SSN", "PERSON", "LOCATION", "IP_ADDRESS", "URL", "DATE_TIME"
] as const;

export type PiiType = (typeof PII_TYPES)[number];

export const PII_ACTIONS = ["BLOCK", "REDACT", "DISABLED"] as const;
export type PiiAction = (typeof PII_ACTIONS)[number];

export const SECRETS_ACTIONS = ["MASK", "BLOCK", "DISABLED"] as const;
export type SecretsAction = (typeof SECRETS_ACTIONS)[number];

export interface KnowledgeBaseConfig {
  enabled: boolean;
  name?: string;
  vectorStore: VectorStore;
  embeddingModel: EmbeddingModel;
  llmModel: string;
  description?: string;
  documents?: Array<{ type: "pdf" | "docx" | "txt" | "website" | "text"; source: string; config?: Record<string, any> }>;
}

export interface MemoryConfig {
  enabled: boolean;
  maxMessages?: number;
}

export interface ToolConfig {
  tools: Array<{
    type: "function" | "tool_class";
    name: string;
    description?: string;
    code?: string;
  }>;
}

export interface ContextConfig {
  contexts: Array<{ name: string; value: string }>;
}

export interface GuardrailsConfig {
  enabled: boolean;
  toxicityThreshold?: number;
  promptInjection?: boolean;
  secretsDetection?: SecretsAction;
  piiDetection?: Record<PiiType, PiiAction>;
  bannedTopics?: string[];
  nsfwCheck?: boolean;
  nsfwThreshold?: number;
  allowedTopics?: string[];
  keywords?: string[];
  fairnessBias?: string[];
}

export interface StructuredOutputConfig {
  enabled: boolean;
  modelCode?: string;
}

export interface FileOutputConfig {
  enabled: boolean;
  imageModel?: string;
}

export interface StreamingConfig {
  enabled: boolean;
}

export interface EvaluationConfig {
  enabled: boolean;
  reflection?: boolean;
  biasCheck?: boolean;
  llmJudge?: boolean;
  groundednessFacts?: string[];
}

export interface ProviderConfig {
  provider: string;
  model: string;
  temperature: number;
  top_p: number;
}