import { CoreStepId, StepId } from "./types";

export interface ConceptPoint {
  number: number;
  title: string;
  description: string;
  icon?: string;
}

export interface DocLink {
  label: string;
  url: string;
}

export interface WizardStepConfig {
  id: CoreStepId;
  title: string;
  subtitle: string;
  icon: string;
  concepts: ConceptPoint[];
  codeTemplate: string;
  fileName: string;
  minHeight?: string;
  maxHeight?: string;
  docLinks?: DocLink[];
}

export interface DocLink {
  label: string;
  url: string;
}

export const WIZARD_STEP_CONFIGS: Record<CoreStepId, WizardStepConfig> = {
  requirements: {
    id: "requirements",
    title: "Requirements",
    subtitle: "Define the agent identity and purpose",
    icon: "📋",
    concepts: [
      {
        number: 1,
        title: "Agent Name",
        description: "Unique identifier for tracking and deployment in Lyzr Studio. Used as the `name` parameter in `studio.create_agent()`.",
      },
      {
        number: 2,
        title: "Agent Description",
        description: "Defines what the agent does and who it serves. Helps with agent discovery and documentation in Lyzr Studio.",
      },
    ],
    codeTemplate: `# Agent identity and purpose

AGENT_NAME = "MyAgent"
AGENT_DESCRIPTION = "What this agent does and who it serves"
`,
    fileName: "requirements.py",
    minHeight: "300px",
    docLinks: [
      { label: "Agents Overview", url: "https://docs.lyzr.ai/enterprise/adk/agents/overview" },
      { label: "Creating Agents", url: "https://docs.lyzr.ai/enterprise/adk/agents/creating-agents" },
    ],
  },
  architecture: {
    id: "architecture",
    title: "Provider & Model",
    subtitle: "Select LLM provider and model configuration",
    icon: "🏗️",
    concepts: [
      {
        number: 1,
        title: "Provider Format",
        description: "Supports short format (gpt-4o) or explicit prefix (openai/gpt-4o, anthropic/claude-sonnet-4.5, google/gemini-2.5-pro). Short format auto-resolves the provider.",
      },
      {
        number: 2,
        title: "Model Trade-offs",
        description: "Pick fast lightweight models (Mini/Flash) for low latency vs reasoning models (Pro/Claude Sonnet/GPT-4o) for complex multi-step reasoning. Consider context window, cost, and latency.",
      },
    ],
    codeTemplate: `# LLM Provider and Model Configuration
#
# Short format (auto-resolves provider from model name):
#   PROVIDER = "gpt-4o"                  # OpenAI
#   PROVIDER = "gpt-4o-mini"             # OpenAI (fast, cost-effective)
#   PROVIDER = "gpt-5"                   # OpenAI (reasoning)
#   PROVIDER = "o3"                      # OpenAI (reasoning)
#   PROVIDER = "claude-sonnet-4.5"       # Anthropic
#   PROVIDER = "claude-opus-4.5"         # Anthropic (reasoning)
#   PROVIDER = "gemini-2.0-flash"        # Google (fast)
#   PROVIDER = "gemini-2.5-pro"          # Google (reasoning)
#   PROVIDER = "llama-3.3-70b-versatile" # Groq (fast)
#   PROVIDER = "sonar-pro"               # Perplexity
#
# Full format (explicit provider prefix):
#   PROVIDER = "openai/gpt-4o"
#   PROVIDER = "anthropic/claude-sonnet-4.5"
#   PROVIDER = "google/gemini-2.5-pro"
#   PROVIDER = "groq/llama-3.3-70b-versatile"
#   PROVIDER = "perplexity/sonar-pro"
#   PROVIDER = "aws-bedrock/anthropic.claude-3-7-sonnet-20250219-v1:0"

PROVIDER = "gpt-4o"
`,
    fileName: "provider.py",
    minHeight: "360px",
    docLinks: [
      { label: "Providers & Models", url: "https://docs.lyzr.ai/enterprise/adk/providers/providers" },
    ],
  },
  persona: {
    id: "persona",
    title: "Persona",
    subtitle: "Define the agent role, goal, and behavior instructions",
    icon: "🎭",
    concepts: [
      {
        number: 1,
        title: "Role",
        description: "Establishes the agent's identity and domain expertise. Becomes the system prompt that defines how the agent behaves.",
      },
      {
        number: 2,
        title: "Goal",
        description: "Explicit objective for every user conversation. The agent works toward achieving this goal in every response.",
      },
      {
        number: 3,
        title: "Instructions",
        description: "Multi-line guidelines, behavior constraints, and response rules. Use triple-quoted strings for multi-line instructions.",
      },
    ],
    codeTemplate: `# Agent Persona — becomes the system prompt
#
# ROLE: The agent's identity/persona (e.g., "You are a senior support specialist")
# GOAL: Primary objective (e.g., "Resolve customer issues quickly and accurately")
# INSTRUCTIONS: Detailed behavior guidelines (multi-line triple-quoted string)

ROLE = "You are a helpful assistant"
GOAL = "Help users with their questions"
INSTRUCTIONS = """Be concise and accurate.
Always cite sources when available.
If unsure, say you don't know."""
`,
    fileName: "persona.py",
    minHeight: "360px",
    docLinks: [
      { label: "Creating Agents", url: "https://docs.lyzr.ai/enterprise/adk/agents/creating-agents" },
      { label: "Agent Features", url: "https://docs.lyzr.ai/enterprise/adk/agents/agent-features" },
    ],
  },
  model: {
    id: "model",
    title: "Model Parameters",
    subtitle: "Configure creativity, sampling, and advanced model behavior",
    icon: "🧠",
    concepts: [
      {
        number: 1,
        title: "Temperature",
        description: "Controls creativity (0.0 = deterministic/exact, 2.0 = highly creative). Lower for factual/analytical tasks, higher for creative writing.",
      },
      {
        number: 2,
        title: "Top_P",
        description: "Nucleus sampling alternative to temperature. Controls response variety by considering only the top P probability mass.",
      },
      {
        number: 3,
        title: "Advanced Parameters",
        description: "Response models (Pydantic), reflection (self-critique), llm_judge (third-party evaluation), bias_check, groundedness_facts for validation.",
      },
    ],
    codeTemplate: `# Model Parameters
#
# temperature: 0.0 (deterministic) — 2.0 (very creative). Default: 0.7
# top_p: 0.0 (strict) — 1.0 (diverse). Default: 0.9
#
# Advanced parameters you can add:
# response_model = MyPydanticModel  # For structured output (Pydantic model)
# file_output = True                # Enable file generation (PDF, DOCX, CSV, etc.)
# image_model = DallE.DALL_E_3      # Enable image generation
# reflection = True                 # Self-reflection to reduce hallucinations
# bias_check = True                 # Bias detection in responses
# llm_judge = True                  # Third-party LLM evaluates responses
# groundedness_facts = ["fact1", "fact2"]  # Validate responses against known facts
# llm_credential_id = "custom_id"   # Custom credential for provider
# additional_model_params = {}      # Extra provider-specific parameters

TEMPERATURE = 0.7
TOP_P = 0.9
`,
    fileName: "model.py",
    minHeight: "360px",
    docLinks: [
      { label: "Creating Agents", url: "https://docs.lyzr.ai/enterprise/adk/agents/creating-agents" },
      { label: "Agent Features", url: "https://docs.lyzr.ai/enterprise/adk/agents/agent-features" },
      { label: "Providers & Models", url: "https://docs.lyzr.ai/enterprise/adk/providers/providers" },
    ],
  },
  knowledge: {
    id: "knowledge",
    title: "Knowledge Base (RAG)",
    subtitle: "Create a knowledge base for retrieval-augmented generation",
    icon: "📚",
    concepts: [
      {
        number: 1,
        title: "Vector Store Selection",
        description: "Default Qdrant, or Weaviate, PgVector, Milvus, Neptune. Qdrant is the default high-performance option.",
      },
      {
        number: 2,
        title: "Embedding Models",
        description: "Select text-embedding-3-large, text-embedding-3-small, text-embedding-ada-002, or gemini-embedding-001. Larger models = better retrieval accuracy.",
      },
      {
        number: 3,
        title: "Chunking & Overlap",
        description: "Chunk size (512–2048) and chunk overlap (64–256). Small chunks = precise retrieval for FAQs; Large chunks = more context for narrative/legal docs.",
      },
      {
        number: 4,
        title: "Ingestion Sources",
        description: "Add PDFs, DOCX, TXT files, website URLs (with max_pages/max_depth crawling), or raw text FAQs. Use kb.add_pdf(), kb.add_docx(), kb.add_txt(), kb.add_website(), kb.add_text().",
      },
    ],
    codeTemplate: `# Knowledge Base (RAG)
#
# Create a knowledge base for retrieval-augmented generation.
# Name must use lowercase, numbers, and underscores only (1-100 chars).
#
# Vector stores: qdrant (default), weaviate, pg_vector, milvus, neptune
# Embedding models: text-embedding-3-large, text-embedding-3-small, text-embedding-ada-002, gemini-embedding-001
# LLM models: gpt-4o, gpt-4o-mini, claude-sonnet-4.5, etc.
#
# Two ways to feed documents to the agent:
#   1. Inline via add_text() below — data is embedded at deploy time (always works).
#   2. Upload PDFs/files in the chat UI — extracted and analyzed on the fly.

kb = studio.create_knowledge_base(
    name="my_knowledge_base",
    vector_store="qdrant",
    embedding_model="text-embedding-3-large",
    llm_model="gpt-4o",
    description="Knowledge base for RAG-powered responses"
)

# Ingest content (chunk_size: 512-2048, chunk_overlap: 64-256)
# Small chunks (512/64): precise retrieval for FAQs, technical docs
# Large chunks (2048/256): more context for narrative, legal docs

kb.add_text("Your domain knowledge goes here — this will be embedded and searchable at runtime.", source="faq")

# For local file ingestion (files must exist on the Lyzr execution server):
# kb.add_pdf("document.pdf", chunk_size=1024, chunk_overlap=128)
# kb.add_docx("report.docx", chunk_size=1500)
# kb.add_txt("notes.txt")
# kb.add_website("https://docs.example.com", max_pages=50, max_depth=3)
# kb.add_website(["https://example.com/page1", "https://example.com/page2"])
`,
    fileName: "knowledge.py",
    minHeight: "400px",
    docLinks: [
      { label: "Knowledge Bases Overview", url: "https://docs.lyzr.ai/enterprise/adk/knowledge-bases/overview" },
      { label: "Creating Knowledge Bases", url: "https://docs.lyzr.ai/enterprise/adk/knowledge-bases/creating-kb" },
      { label: "Adding Documents", url: "https://docs.lyzr.ai/enterprise/adk/knowledge-bases/adding-documents" },
      { label: "Querying Knowledge Bases", url: "https://docs.lyzr.ai/enterprise/adk/knowledge-bases/querying" },
      { label: "Managing Knowledge Bases", url: "https://docs.lyzr.ai/enterprise/adk/knowledge-bases/managing-kb" },
    ],
  },
  memory: {
    id: "memory",
    title: "Memory",
    subtitle: "Enable conversation memory with configurable message count",
    icon: "🧠",
    concepts: [
      {
        number: 1,
        title: "Session Memory",
        description: "Maintains state across user interactions using session_id. Each session has independent memory.",
      },
      {
        number: 2,
        title: "Message History Limit (MEMORY_MESSAGES)",
        description: "Number of recent chat turns (1–50) passed to the LLM context window. Small (1-20) for Q&A; Medium (20-50) for conversations; Large (30-50) for complex research.",
      },
    ],
    codeTemplate: `# Conversation Memory
#
# Number of recent messages to remember per session (1-50).
# Memory is maintained per session_id in agent.run().
#
# Best practices:
# - Small (1-20): Quick Q&A, single-turn tasks
# - Medium (20-50): Typical conversations, support
# - Large (30-50): Complex multi-turn tasks, research

MEMORY_MESSAGES = 30

# Session management (handled at runtime):
# session_id = f"user_{user_id}_conv_{conversation_id}"
# agent.run(message, session_id=session_id)
`,
    fileName: "memory.py",
    minHeight: "300px",
    docLinks: [
      { label: "Memory Overview", url: "https://docs.lyzr.ai/enterprise/adk/memory/overview" },
      { label: "Agent Memory", url: "https://docs.lyzr.ai/enterprise/adk/memory/agent-memory" },
    ],
  },
  tools: {
    id: "tools",
    title: "Tools",
    subtitle: "Add Python functions the agent can call during conversations",
    icon: "🔧",
    concepts: [
      {
        number: 1,
        title: "Function Schema",
        description: "Auto-inferred parameter types and docstrings used by the LLM for function calling. Requirements: type hints on all params, return type, descriptive docstring.",
      },
      {
        number: 2,
        title: "Execution Flow",
        description: "The agent executes external API calls or Python functions dynamically during reasoning. Results are returned to the agent to continue reasoning. Supports both sync and async functions.",
      },
    ],
    codeTemplate: `# Local Tools
#
# Python functions the agent can call during conversations.
# The ADK auto-infers: name (function name), description (docstring), parameters (type hints).
# Requirements: type hints on all params, return type, descriptive docstring.
#
# Supported types: str, int, float, bool, list, dict, Optional[T]
# Required params = no default value; Optional params = have default value.

def get_weather(city: str) -> str:
    """Get current weather for a city"""
    return f"Weather in {city}: 72°F, Sunny"

def search_database(query: str, limit: int = 10) -> list:
    """Search records in the database"""
    return [{"id": 1, "name": "Sample"}]

def calculate(expression: str) -> float:
    """Evaluate a mathematical expression safely"""
    return eval(expression)

# Advanced: Tool class for complex schemas
# from lyzr.tools import Tool
#
# tool = Tool(
#     name="search_products",
#     description="Search for products by query and category",
#     parameters={
#         "type": "object",
#         "properties": {
#             "query": {"type": "string", "description": "Search query"},
#             "category": {"type": "string", "enum": ["all", "electronics", "clothing"]}
#         },
#         "required": ["query"]
#     },
#     function=search_products
# )
# agent.add_tool(tool)
`,
    fileName: "tools.py",
    minHeight: "360px",
    docLinks: [
      { label: "Tools Overview", url: "https://docs.lyzr.ai/enterprise/adk/tools/overview" },
      { label: "Creating Tools", url: "https://docs.lyzr.ai/enterprise/adk/tools/creating-tools" },
      { label: "Tool Execution", url: "https://docs.lyzr.ai/enterprise/adk/tools/tool-execution" },
    ],
  },
  contexts: {
    id: "contexts",
    title: "Contexts",
    subtitle: "Inject persistent background information into conversations",
    icon: "📄",
    concepts: [
      {
        number: 1,
        title: "Persistent Background",
        description: "Inject static domain context into every user conversation session. Use ctx_ prefix so the compiler auto-wires them to the agent via contexts=[ctx_company, ctx_policies].",
      },
    ],
    codeTemplate: `# Contexts
#
# Key-value pairs providing persistent background information to the agent.
# Use ctx_ prefix so the compiler auto-wires them to the agent.

ctx_company = studio.create_context(
    name="company_info",
    value="Acme Corp — Founded 2020, 500+ employees, SaaS platform for healthcare"
)

ctx_policies = studio.create_context(
    name="company_policies",
    value="Refund: 30 days. Support: 24/7 via chat. SLA: 99.9% uptime."
)

# Multiple contexts passed as list: contexts=[ctx_company, ctx_policies]
`,
    fileName: "contexts.py",
    minHeight: "300px",
    docLinks: [
      { label: "Contexts", url: "https://docs.lyzr.ai/enterprise/adk/contexts/contexts" },
    ],
  },
  guardrails: {
    id: "guardrails",
    title: "Guardrails (RAI)",
    subtitle: "Add safety: toxicity, PII, prompt injection, topic control",
    icon: "🛡️",
    concepts: [
      {
        number: 1,
        title: "Toxicity Threshold",
        description: "Dynamic score filtering (0.0 to 1.0) to block harmful output. Lower = stricter. 0.1-0.2 very strict (children/healthcare), 0.3-0.4 strict (customer service), 0.5-0.6 moderate, 0.7-0.9 relaxed.",
      },
      {
        number: 2,
        title: "PII Detection",
        description: "Actions (BLOCK, REDACT, DISABLED) for credit cards, SSN, emails, phone numbers, addresses, person names, locations, IP addresses, URLs, dates. CREDIT_CARD/SSN typically BLOCK, EMAIL/PHONE typically REDACT.",
      },
      {
        number: 3,
        title: "Prompt Injection & Secrets",
        description: "Toggles to block prompt injection attacks (instruction overrides, role manipulation, jailbreak attempts) and mask hardcoded API keys/secrets. Secrets detection uses MASK (replace with asterisks) or BLOCK.",
      },
      {
        number: 4,
        title: "Topic Control & Keywords",
        description: "Banned topics (blocklist) or allowed topics (allowlist). Keyword filtering for specific banned words. Fairness & bias detection for gender, race, age, disability, religion.",
      },
    ],
    codeTemplate: `# RAI Guardrails Policy
#
# Full feature policy with all RAI components:
# - Toxicity detection (threshold 0.0-1.0)
# - Prompt injection detection
# - PII detection (BLOCK, REDACT, DISABLED per type)
# - Secrets detection (MASK, BLOCK, DISABLED)
# - NSFW detection
# - Topic control (banned/allowed)
# - Keyword filtering
# - Fairness & bias detection

from lyzr.rai import PIIType, PIIAction, SecretsAction

policy = studio.create_rai_policy(
    name="ComprehensiveSafety",
    description="Full safety coverage for production agent",
    toxicity_threshold=0.3,
    prompt_injection=True,
    secrets_detection=SecretsAction.MASK,
    pii_detection={
        PIIType.CREDIT_CARD: PIIAction.BLOCK,
        PIIType.SSN: PIIAction.BLOCK,
        PIIType.EMAIL: PIIAction.REDACT,
        PIIType.PHONE: PIIAction.REDACT,
        PIIType.PERSON: PIIAction.DISABLED,
        PIIType.LOCATION: PIIAction.DISABLED,
        PIIType.IP_ADDRESS: PIIAction.DISABLED,
        PIIType.URL: PIIAction.DISABLED,
        PIIType.DATE_TIME: PIIAction.DISABLED,
    },
    banned_topics=["politics", "religion", "competitors", "legal_advice", "medical_advice"],
    nsfw_check=True,
    nsfw_threshold=0.8,
    allowed_topics={"enabled": True, "topics": ["customer_support", "products", "billing", "technical_help"]},
    keywords={"enabled": True, "keywords": ["password", "secret_key", "api_key", "private_key"]},
    fairness_and_bias={"enabled": True, "categories": ["gender", "race", "age", "disability", "religion"]}
)
`,
    fileName: "guardrails.py",
    minHeight: "400px",
    docLinks: [
      { label: "RAI Guardrails Overview", url: "https://docs.lyzr.ai/enterprise/adk/rai-guardrails/overview" },
      { label: "Creating Policies", url: "https://docs.lyzr.ai/enterprise/adk/rai-guardrails/creating-policies" },
      { label: "RAI Features", url: "https://docs.lyzr.ai/enterprise/adk/rai-guardrails/rai-features" },
    ],
  },
  structuredOutput: {
    id: "structuredOutput",
    title: "Structured Output",
    subtitle: "Define Pydantic models for type-safe agent responses",
    icon: "📐",
    concepts: [
      {
        number: 1,
        title: "Type Safety",
        description: "Enforcing exact JSON/Pydantic schemas for agent responses. The model is passed as response_model to studio.create_agent(). Result accessed via response.structured_output.",
      },
    ],
    codeTemplate: `# Structured Output
#
# Define Pydantic models for type-safe agent responses.
# The model is passed as response_model to studio.create_agent().

from pydantic import BaseModel, Field
from typing import Optional, List
from enum import Enum

class Sentiment(str, Enum):
    POSITIVE = "positive"
    NEGATIVE = "negative"
    NEUTRAL = "neutral"

class AnalysisResult(BaseModel):
    sentiment: Sentiment = Field(description="Overall sentiment classification")
    confidence: float = Field(description="Confidence score 0.0-1.0", ge=0.0, le=1.0)
    keywords: List[str] = Field(description="Key terms found in text")
    summary: str = Field(description="Brief summary of the analysis")
    requires_followup: bool = Field(default=False, description="Whether human review is needed")

# Pass to agent: agent = studio.create_agent(..., response_model=AnalysisResult)
# Result accessed via: response.structured_output
`,
    fileName: "structured_output.py",
    minHeight: "360px",
    docLinks: [
      { label: "Structured Outputs", url: "https://docs.lyzr.ai/enterprise/adk/structured-outputs/structured-outputs" },
    ],
  },
  fileOutput: {
    id: "fileOutput",
    title: "File & Image Output",
    subtitle: "Enable PDF/DOCX/CSV generation and DALL-E/Gemini image creation",
    icon: "📁",
    concepts: [
      {
        number: 1,
        title: "File Generation",
        description: "Enabling PDF, DOCX, CSV, XLSX, PPTX, TXT, HTML, JSON exports directly from agent tasks. Enable with file_output=True in studio.create_agent().",
      },
      {
        number: 2,
        title: "Image Generation",
        description: "Integrating DALL-E 3, DALL-E 2, GPT-Image-1, Gemini Pro/Flash image generation tools. Enable with image_model=DallE.DALL_E_3 or Gemini.PRO.",
      },
    ],
    codeTemplate: `# File & Image Output
#
# Enable file generation (PDF, DOCX, CSV, XLSX, PPTX, TXT, HTML, JSON)
# and image generation (DALL-E 3, DALL-E 2, GPT-Image-1, Gemini Pro/Flash).

from lyzr.image_models import DallE, Gemini

# File output only:
# agent = studio.create_agent(..., file_output=True)

# Image generation only:
# agent = studio.create_agent(..., image_model=DallE.DALL_E_3)

# Combined:
# agent = studio.create_agent(..., file_output=True, image_model=Gemini.PRO)

# Available image models:
# DallE.DALL_E_3      # Highest quality
# DallE.DALL_E_2      # Standard quality
# DallE.GPT_IMAGE_1   # GPT-based
# DallE.GPT_IMAGE_1_5 # Enhanced GPT-based
# Gemini.PRO          # High quality
# Gemini.FLASH        # Fast generation

# Result handling:
# response = agent.run("Create a report")
# if response.has_files():
#     for artifact in response.files:
#         print(f"Generated: {artifact.name} ({artifact.format_type})")
#         artifact.download(f"./output/{artifact.name}")
`,
    fileName: "file_output.py",
    minHeight: "360px",
    docLinks: [
      { label: "File & Image Output Overview", url: "https://docs.lyzr.ai/enterprise/adk/file-image-output/overview" },
      { label: "File Generation", url: "https://docs.lyzr.ai/enterprise/adk/file-image-output/file-generation" },
      { label: "Image Generation", url: "https://docs.lyzr.ai/enterprise/adk/file-image-output/image-generation" },
    ],
  },
  streaming: {
    id: "streaming",
    title: "Streaming",
    subtitle: "Enable real-time chunked responses for chat interfaces",
    icon: "🌊",
    concepts: [
      {
        number: 1,
        title: "Event Streaming",
        description: "Real-time token streaming for smooth UI feedback. Use stream=True in agent.run() to get an iterator of AgentStream chunks. Each chunk has content (accumulated), delta (new text), done flag, session_id, chunk_index, metadata, structured_data (final chunk), artifact_files (final chunk).",
      },
      {
        number: 2,
        title: "Error Handling",
        description: "Graceful fallback handling for API rate limits and execution exceptions. Streaming with sessions maintains memory. Streaming with file output places files in final chunk. Streaming with structured output places parsed model in final chunk.",
      },
    ],
    codeTemplate: `# Streaming Responses
#
# Enable real-time chunked responses for chat UIs.
# Use stream=True in agent.run() to get an iterator of AgentStream chunks.

# Non-streaming (default):
# response = agent.run("Hello")
# print(response.response)

# Streaming:
# for chunk in agent.run("Tell me a story", stream=True):
#     print(chunk.content, end="", flush=True)
#     if chunk.done:
#         print("\\n--- Generation complete ---")
#         break

# AgentStream properties:
#   chunk.content   - Accumulated content so far
#   chunk.delta     - New text in this chunk
#   chunk.done      - True if final chunk
#   chunk.session_id
#   chunk.chunk_index
#   chunk.metadata
#   chunk.structured_data  - Parsed Pydantic model (final chunk only)
#   chunk.artifact_files   - Generated files (final chunk only)

# Streaming with sessions (maintains memory):
# session_id = "user_123_chat"
# for chunk in agent.run("Hello", session_id=session_id, stream=True):
#     print(chunk.delta, end="", flush=True)
# for chunk in agent.run("What's my name?", session_id=session_id, stream=True):
#     print(chunk.delta, end="", flush=True)

# Streaming with file output (files in final chunk):
# agent = studio.create_agent(..., file_output=True)
# final_chunk = None
# for chunk in agent.run("Create PDF report", stream=True):
#     print(chunk.delta, end="", flush=True)
#     if chunk.done:
#         final_chunk = chunk
# if final_chunk and final_chunk.has_files():
#     for f in final_chunk.files:
#         f.download(f"./downloads/{f.name}")

# Streaming with structured output (model in final chunk):
# final_chunk = None
# for chunk in agent.run("Analyze sentiment", stream=True, response_format=SentimentModel):
#     print(chunk.delta, end="", flush=True)
#     if chunk.done:
#         final_chunk = chunk
# if final_chunk and final_chunk.structured_data:
#     result = final_chunk.structured_data
#     print(f"Sentiment: {result.sentiment}")
`,
    fileName: "streaming.py",
    minHeight: "400px",
  },
  evaluation: {
    id: "evaluation",
    title: "Evaluation",
    subtitle: "Configure reflection, bias check, LLM judge, and groundedness",
    icon: "📈",
    concepts: [
      {
        number: 1,
        title: "Reflection",
        description: "Self-critique to reduce hallucinations. Enable with reflection=True or agent.enable_reflection(). The agent reviews its own output before returning.",
      },
      {
        number: 2,
        title: "Bias Check",
        description: "Detect biased responses. Enable with bias_check=True or agent.enable_bias_check(). Checks for gender, race, age, disability, religion bias.",
      },
      {
        number: 3,
        title: "LLM Judge",
        description: "Third-party LLM evaluates responses. Enable with llm_judge=True or agent.enable_llm_judge(). Provides external quality assessment.",
      },
      {
        number: 4,
        title: "Groundedness",
        description: "Validate responses against known facts. Use groundedness_facts=[\"fact1\", \"fact2\"] or agent.add_groundedness_facts([...]). Ensures responses align with verified information.",
      },
    ],
    codeTemplate: `# Evaluation Features
#
# Configure advanced evaluation features to improve response quality.

# Reflection - Self-critique to reduce hallucinations
# agent = agent.enable_reflection()
# agent.has_reflection()  # bool
# agent = agent.disable_reflection()

# Bias Check - Detect biased responses
# agent = agent.enable_bias_check()
# agent.has_bias_check()  # bool
# agent = agent.disable_bias_check()

# LLM Judge - Third-party LLM evaluates responses
# agent = agent.enable_llm_judge()
# agent.has_llm_judge()  # bool
# agent = agent.disable_llm_judge()

# Groundedness - Validate against known facts
# agent = agent.add_groundedness_facts([
#     "Company founded in 2020",
#     "Headquarters in San Francisco",
#     "Product launched Q1 2023"
# ])
# agent.has_groundedness()  # bool
# agent = agent.remove_groundedness()

# Combined example:
# agent = studio.create_agent(
#     name="Reliable Bot",
#     provider="gpt-4o",
#     role="Fact-based assistant",
#     goal="Provide accurate information",
#     instructions="Only state verified facts"
# )
# agent = agent.enable_reflection()
# agent = agent.enable_bias_check()
# agent = agent.enable_llm_judge()
# agent = agent.add_groundedness_facts([
#     "Product price: $99/month",
#     "Free trial: 14 days",
#     "Support email: support@company.com"
# ])
`,
    fileName: "evaluation.py",
    minHeight: "360px",
    docLinks: [
      { label: "Agent Features", url: "https://docs.lyzr.ai/enterprise/adk/agents/agent-features" },
      { label: "Responses", url: "https://docs.lyzr.ai/enterprise/adk/responses/responses" },
      { label: "Exceptions", url: "https://docs.lyzr.ai/enterprise/adk/exceptions/exceptions" },
    ],
  },
};

export function getStepConfig(stepId: CoreStepId): WizardStepConfig {
  return WIZARD_STEP_CONFIGS[stepId];
}

export function getAllStepConfigs(): WizardStepConfig[] {
  return Object.values(WIZARD_STEP_CONFIGS);
}