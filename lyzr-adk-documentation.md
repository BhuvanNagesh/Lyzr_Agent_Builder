# Lyzr ADK (Agent Development Kit) — Complete Documentation

> **Source**: https://docs.lyzr.ai/enterprise/adk/
> **Package**: `pip install lyzr-adk`
> **License**: Proprietary

---

## Table of Contents

1. [Overview & Getting Started](#1-overview--getting-started)
2. [Studio — Main Entry Point](#2-studio--main-entry-point)
3. [Agents](#3-agents)
   - 3.1 [Agents Overview](#31-agents-overview)
   - 3.2 [Creating Agents](#32-creating-agents)
   - 3.3 [Running Agents](#33-running-agents)
   - 3.4 [Managing Agents](#34-managing-agents)
   - 3.5 [Agent Features](#35-agent-features)
4. [Knowledge Bases (RAG)](#4-knowledge-bases-rag)
   - 4.1 [Knowledge Bases Overview](#41-knowledge-bases-overview)
   - 4.2 [Creating Knowledge Bases](#42-creating-knowledge-bases)
   - 4.3 [Adding Documents](#43-adding-documents)
   - 4.4 [Querying Knowledge Bases](#44-querying-knowledge-bases)
   - 4.5 [Managing Knowledge Bases](#45-managing-knowledge-bases)
5. [Memory](#5-memory)
   - 5.1 [Memory Overview](#51-memory-overview)
   - 5.2 [Agent Memory](#52-agent-memory)
6. [Tools](#6-tools)
   - 6.1 [Tools Overview](#61-tools-overview)
   - 6.2 [Creating Tools](#62-creating-tools)
   - 6.3 [Tool Execution](#63-tool-execution)
7. [Contexts](#7-contexts)
8. [RAI Guardrails](#8-rai-guardrails)
   - 8.1 [RAI Overview](#81-rai-overview)
   - 8.2 [Creating RAI Policies](#82-creating-rai-policies)
   - 8.3 [RAI Features](#83-rai-features)
9. [Structured Outputs](#9-structured-outputs)
10. [File & Image Output](#10-file--image-output)
    - 10.1 [File & Image Overview](#101-file--image-overview)
    - 10.2 [File Generation](#102-file-generation)
    - 10.3 [Image Generation](#103-image-generation)
11. [Streaming](#11-streaming)
12. [Providers & Models](#12-providers--models)
13. [Response Types](#13-response-types)
14. [Exceptions & Error Handling](#14-exceptions--error-handling)

---

## 1. Overview & Getting Started

The **Lyzr ADK (Agent Development Kit)** is a Python library for building, deploying, and managing AI agents. It provides a simple, intuitive interface to create agents with features like RAG, memory, tools, and responsible AI guardrails.

### Installation

```bash
pip install lyzr-adk
```

### Quick Start

```python
from lyzr import Studio

# Initialize the SDK
studio = Studio(api_key="your-api-key")

# Create an agent
agent = studio.create_agent(
    name="My Assistant",
    provider="gpt-4o",
    role="Helpful assistant",
    goal="Help users with their questions",
    instructions="Be concise and accurate"
)

# Run the agent
response = agent.run("What is machine learning?")
print(response.response)
```

### Authentication

#### Getting Your API Key

1. Sign in to [Lyzr Studio](https://studio.lyzr.ai)
2. Go to your [Account page](https://studio.lyzr.ai/account/)
3. Copy your API key

**Keep your API key secure. Never commit it to version control.**

#### Providing the API Key

You can provide the API key in three ways:

**Direct Parameter:**
```python
studio = Studio(api_key="your-api-key")
```

**Environment Variable:**
```bash
export LYZR_API_KEY="your-api-key"
```
```python
studio = Studio()  # Reads from LYZR_API_KEY
```

**.env File:**
```
LYZR_API_KEY=your-api-key
```
```python
studio = Studio()  # Auto-loads from .env
```

### Key Concepts

| Concept | Description |
|---------|-------------|
| **Studio** | Main entry point — manages connections and provides methods to create/manage all resources |
| **Agents** | AI-powered entities backed by an LLM provider with customizable roles, goals, and instructions |
| **Knowledge Bases** | Vector databases enabling RAG — store and query documents |
| **Memory** | Maintain conversation context across sessions |
| **Tools** | Python functions that agents can execute |
| **Contexts** | Key-value pairs providing background information to agents |
| **RAI Guardrails** | Safety features — toxicity detection, PII handling, content filtering |
| **Structured Outputs** | Type-safe responses using Pydantic models |
| **File & Image Output** | Generate PDFs, DOCX, CSV, images during conversations |
| **Streaming** | Real-time chunk-by-chunk response streaming |

### Supported Providers

| Provider | Models |
|----------|--------|
| **OpenAI** | gpt-4o, gpt-4o-mini, gpt-5, o3, o4-mini |
| **Anthropic** | claude-sonnet-4.5, claude-opus-4.5, claude-3.7 |
| **Google** | gemini-2.0-flash, gemini-2.5-pro, gemini-3.0-pro |
| **Groq** | llama-3.3-70b, llama-4-maverick |
| **Perplexity** | sonar, sonar-pro |
| **AWS Bedrock** | nova-pro, claude-3.7-sonnet |

### Context Manager

The ADK supports context manager pattern for automatic cleanup:

```python
with Studio(api_key="your-api-key") as studio:
    agent = studio.create_agent(...)
    response = agent.run("Hello")
# Connection automatically closed
```

---

## 2. Studio — Main Entry Point

The `Studio` class is the main entry point for the Lyzr ADK. It manages authentication, connections, and provides methods to create and manage all resources.

### Initialization

```python
Studio(
    api_key: str = None,   # API key (or use LYZR_API_KEY env var)
    log: str = "warning"   # Logging level: "debug", "info", "warning", "error", "none"
)
```

### Agent Methods

| Method | Description |
|--------|-------------|
| `create_agent()` | Create a new agent with full configuration |
| `get_agent(agent_id)` | Retrieve an agent by ID |
| `list_agents()` | List all agents |
| `delete_agent(agent_id)` | Delete an agent |
| `bulk_delete_agents(agent_ids)` | Delete multiple agents |

**`create_agent()` parameters:**

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `name` | str | required | Agent name (1-200 chars) |
| `provider` | str | None | LLM provider/model |
| `role` | str | None | Agent role/persona |
| `goal` | str | None | Primary objective |
| `instructions` | str | None | Detailed behavior instructions |
| `temperature` | float | 0.7 | Creativity (0.0-2.0) |
| `top_p` | float | 0.9 | Nucleus sampling (0.0-1.0) |
| `response_model` | BaseModel | None | Pydantic model for structured output |
| `memory` | int | None | Messages to remember (1-50) |
| `contexts` | List[Context] | None | Background contexts |
| `rai_policy` | RAIPolicy | None | Responsible AI policy |
| `file_output` | bool | False | Enable file generation |
| `image_model` | ImageModelConfig | None | Image generation model |
| `reflection` | bool | False | Self-reflection to reduce hallucinations |
| `bias_check` | bool | False | Bias detection in responses |
| `llm_judge` | bool | False | Third-party LLM evaluates responses |
| `groundedness_facts` | List[str] | None | Facts for response validation |
| `llm_credential_id` | str | Auto | Custom credential ID |
| `additional_model_params` | Dict | None | Extra provider-specific params |

### Knowledge Base Methods

| Method | Description |
|--------|-------------|
| `create_knowledge_base()` | Create a new KB for RAG |
| `get_knowledge_base(kb_id)` | Get KB by ID |
| `list_knowledge_bases()` | List all KBs |
| `delete_knowledge_base(kb_id)` | Delete a KB |
| `bulk_delete_knowledge_bases(kb_ids)` | Delete multiple KBs |

### Context Methods

| Method | Description |
|--------|-------------|
| `create_context(name, value)` | Create a context (key-value) |
| `get_context(context_id)` | Get context by ID |
| `list_contexts()` | List all contexts |

### RAI Policy Methods

| Method | Description |
|--------|-------------|
| `create_rai_policy(...)` | Create a Responsible AI policy |
| `get_rai_policy(policy_id)` | Get RAI policy by ID |
| `list_rai_policies()` | List all RAI policies |

### Memory Methods

| Method | Description |
|--------|-------------|
| `create_memory_credential(provider, config)` | Create a memory credential |

### Module Access

You can also access methods through dedicated modules:

```python
studio = Studio(api_key="sk-xxx")

# Agents
agent = studio.agents.create(...)
agent = studio.agents.get(agent_id)
agents = studio.agents.list()

# Knowledge bases
kb = studio.knowledge_bases.create(...)
kb = studio.knowledge_bases.get(kb_id)

# Contexts
ctx = studio.contexts.create(...)
ctx = studio.contexts.get(context_id)

# RAI
policy = studio.rai.create_policy(...)
policy = studio.rai.get_policy(policy_id)

# Memory
memory = studio.memory.create_credential(...)
```

### Logging

```python
studio = Studio(log="debug")    # Show all details
studio = Studio(log="info")     # General information
studio = Studio(log="warning")  # Warnings and errors (default)
studio = Studio(log="error")    # Errors only
studio = Studio(log="none")     # Disable logging
```

---

## 3. Agents

### 3.1 Agents Overview

Agents are AI-powered entities that can understand and respond to messages. Each agent is backed by an LLM provider and can be customized with roles, goals, instructions, and features like memory, tools, and RAG.

#### Agent Lifecycle

```
Create → Configure → Run → Manage
```

1. **Create**: `studio.create_agent()` with name, provider, configuration
2. **Configure**: Add memory, tools, contexts, RAI policies
3. **Run**: `agent.run()` to get responses
4. **Manage**: Update, clone, or delete agents as needed

#### Agent Properties

| Property | Type | Description |
|----------|------|-------------|
| `id` | str | Unique agent identifier |
| `name` | str | Agent name |
| `description` | str | Agent description |
| `provider_id` | str | LLM provider (e.g., "openai") |
| `model` | str | Model name (e.g., "gpt-4o") |
| `role` | str | Agent role |
| `goal` | str | Agent goal |
| `instructions` | str | Agent instructions |
| `temperature` | float | Creativity setting (0.0-2.0) |
| `top_p` | float | Nucleus sampling (0.0-1.0) |

### 3.2 Creating Agents

#### Function Signature

```python
studio.create_agent(
    name: str,
    provider: str = None,
    role: str = None,
    goal: str = None,
    instructions: str = None,
    description: str = None,
    temperature: float = 0.7,
    top_p: float = 0.9,
    response_model: BaseModel = None,
    memory: int = None,
    contexts: List[Context] = None,
    rai_policy: RAIPolicy = None,
    file_output: bool = False,
    image_model: ImageModelConfig = None,
    reflection: bool = False,
    bias_check: bool = False,
    llm_judge: bool = False,
    groundedness_facts: List[str] = None,
    llm_credential_id: str = None,
    additional_model_params: Dict = None,
) -> Agent
```

#### Provider Formats

**Short format** (auto-resolves):
```python
agent = studio.create_agent(provider="gpt-4o")               # → OpenAI
agent = studio.create_agent(provider="claude-sonnet-4.5")    # → Anthropic
agent = studio.create_agent(provider="gemini-2.5-pro")       # → Google
```

**Full format** (explicit):
```python
agent = studio.create_agent(provider="openai/gpt-4o")
agent = studio.create_agent(provider="anthropic/claude-sonnet-4.5")
agent = studio.create_agent(provider="google/gemini-2.5-pro")
```

#### Examples

```python
# Basic agent
agent = studio.create_agent(
    name="Assistant",
    provider="gpt-4o",
    role="General assistant",
    goal="Help users with questions",
    instructions="Be helpful and concise"
)

# Agent with structured output
from pydantic import BaseModel

class SentimentAnalysis(BaseModel):
    sentiment: str
    confidence: float
    keywords: list[str]

agent = studio.create_agent(
    name="Sentiment Analyzer",
    provider="gpt-4o",
    role="Sentiment analyst",
    goal="Analyze text sentiment",
    instructions="Analyze the sentiment of the provided text",
    response_model=SentimentAnalysis
)

# Agent with memory
agent = studio.create_agent(
    name="Conversational Bot",
    provider="gpt-4o",
    role="Conversational assistant",
    goal="Have natural conversations",
    instructions="Remember context from previous messages",
    memory=30
)

# Agent with RAI policy
from lyzr import PIIType, PIIAction, SecretsAction

policy = studio.create_rai_policy(
    name="SafePolicy",
    description="Content safety guardrails",
    toxicity_threshold=0.3,
    secrets_detection=SecretsAction.MASK,
    pii_detection={
        PIIType.CREDIT_CARD: PIIAction.BLOCK,
        PIIType.EMAIL: PIIAction.REDACT,
    }
)
agent = studio.create_agent(
    name="Support Bot",
    provider="gpt-4o",
    role="Customer support",
    goal="Help customers safely",
    instructions="Never expose sensitive data",
    rai_policy=policy
)

# Agent with contexts
company_ctx = studio.create_context(
    name="company_info",
    value="Acme Corp - Founded 2020, 50k customers, SaaS platform"
)
agent = studio.create_agent(
    name="Sales Bot",
    provider="gpt-4o",
    role="Sales representative",
    goal="Answer product questions",
    contexts=[company_ctx]
)

# Agent with file output
agent = studio.create_agent(
    name="Report Generator",
    provider="gpt-4o",
    role="Report writer",
    goal="Generate reports",
    instructions="Create detailed PDF reports",
    file_output=True
)

# Agent with image generation
from lyzr.image_models import DallE

agent = studio.create_agent(
    name="Image Creator",
    provider="gpt-4o",
    role="Image generator",
    goal="Create images from descriptions",
    image_model=DallE.DALL_E_3
)
```

#### Return Value

Returns an `Agent` object with methods:
- `run()` — Execute the agent
- `update()` — Update configuration
- `delete()` — Delete the agent
- `clone()` — Clone the agent
- `add_tool()` — Add a local tool
- `add_memory()` — Add memory
- `add_context()` — Add context
- `add_rai_policy()` — Add RAI policy

### 3.3 Running Agents

#### Function Signature

```python
agent.run(
    message: str,
    session_id: str = None,
    stream: bool = False,
    user_id: str = None,
    knowledge_bases: List[KnowledgeBase] = None,
    **kwargs
) -> AgentResponse | BaseModel | Iterator[AgentStream]
```

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `message` | str | required | User message to process |
| `session_id` | str | Auto-generated | Session ID for conversation continuity |
| `stream` | bool | False | Enable streaming responses |
| `user_id` | str | Auto-generated | User identifier |
| `knowledge_bases` | List | None | Knowledge bases for RAG at runtime |

#### Return Value by Configuration

| Configuration | Return Type |
|---------------|-------------|
| Default | `AgentResponse` |
| `response_model` set | Pydantic model instance |
| `stream=True` | `Iterator[AgentStream]` |

#### Basic Usage

```python
# Simple run
response = agent.run("Hello, how are you?")
print(response.response)

# With session ID (maintains context)
response1 = agent.run("My name is Alice", session_id="user_123_session")
response2 = agent.run("What's my name?", session_id="user_123_session")
print(response2.response)  # "Your name is Alice"
```

#### Streaming Responses

```python
for chunk in agent.run("Tell me a story", stream=True):
    print(chunk.content, end="", flush=True)

    if chunk.done:
        print("\n--- Generation complete ---")
```

**AgentStream Properties:**

| Property | Type | Description |
|----------|------|-------------|
| `content` | str | Accumulated content so far |
| `delta` | str | New content in this chunk |
| `done` | bool | True if this is the final chunk |
| `session_id` | str | Session identifier |
| `chunk_index` | int | Index of this chunk |
| `metadata` | dict | Additional metadata |
| `structured_data` | BaseModel | Parsed structured data (final chunk only) |
| `artifact_files` | List[Artifact] | Generated files (final chunk only) |

#### Runtime Knowledge Bases

```python
kb = studio.create_knowledge_base(name="Product Docs")
kb.add_pdf("manual.pdf")

response = agent.run(
    "How do I reset my password?",
    knowledge_bases=[kb]
)

# Multiple knowledge bases
response = agent.run(
    "What's the return policy for product X?",
    knowledge_bases=[product_kb, policy_kb]
)

# Custom runtime configuration
response = agent.run(
    "Find detailed specifications",
    knowledge_bases=[
        kb.with_config(
            top_k=10,
            score_threshold=0.7,
            retrieval_type="mmr"
        )
    ]
)
```

#### AgentResponse Object

| Property | Type | Description |
|----------|------|-------------|
| `response` | str | The agent's text response |
| `session_id` | str | Session identifier |
| `message_id` | str | Unique message ID |
| `metadata` | dict | Additional metadata |
| `tool_calls` | List[dict] | Tools called during execution |
| `raw_response` | dict | Raw API response |
| `artifact_files` | List[Artifact] | Generated files |

```python
response = agent.run("Create a report")
print(response.response)

if response.has_files():
    for artifact in response.files:
        print(f"File: {artifact.name} ({artifact.format_type})")
        artifact.download(f"./downloads/{artifact.name}")
```

### 3.4 Managing Agents

#### Get Agent

```python
agent = studio.get_agent("agent_id")
print(f"Name: {agent.name}")
print(f"Model: {agent.provider}/{agent.model}")
```

#### List Agents

```python
agents = studio.list_agents()
for agent in agents:
    print(f"- {agent.id}: {agent.name} ({agent.model})")

# Filtering
support_agents = [a for a in agents if "support" in a.name.lower()]
openai_agents = [a for a in agents if a.provider_id == "openai"]
```

#### Update Agent

```python
agent = agent.update(
    name="Updated Support Bot",
    description="Improved customer support agent",
    temperature=0.5,
    memory=50,
    reflection=True,
    file_output=True
)

# Update instructions
agent = agent.update(
    role="Senior support specialist",
    goal="Resolve complex customer issues",
    instructions="""
    You are a senior support specialist. Follow these guidelines:
    1. Always greet the customer
    2. Ask clarifying questions
    3. Provide step-by-step solutions
    """
)
```

**Update parameters:** name, description, temperature, top_p, role, goal, instructions, response_model, file_output, image_output_config, memory, contexts, reflection, bias_check, llm_judge, groundedness_facts, rai_policy, image_model.

#### Delete Agent

```python
agent.delete()  # Returns bool
studio.delete_agent("agent_id")
```

#### Bulk Delete

```python
studio.bulk_delete_agents(["agent_1", "agent_2", "agent_3"])

# Delete all agents
agents = studio.list_agents()
agent_ids = [agent.id for agent in agents]
if agent_ids:
    studio.bulk_delete_agents(agent_ids)
```

#### Clone Agent

```python
cloned = original.clone("My Cloned Agent")

# Clone with default name
cloned = original.clone()
print(cloned.name)  # "Original Name (Clone)"

# Clone and modify
cloned = original.clone("Production Agent")
cloned = cloned.update(temperature=0.3, reflection=True)
```

#### Agent Properties

```python
agent = studio.get_agent("agent_id")
print(agent.id, agent.name, agent.description)
print(agent.provider_id, agent.model, agent.provider)
print(agent.temperature, agent.top_p)
print(agent.role, agent.goal, agent.instructions)
print(agent.created_at, agent.updated_at)

# Feature checks
agent.has_memory()
agent.has_rai_policy()
agent.has_file_output()
agent.has_image_output()
agent.has_reflection()
agent.has_bias_check()
agent.has_llm_judge()
agent.has_groundedness()
```

### 3.5 Agent Features

#### Memory

```python
# Add memory
agent = agent.add_memory(30)

# Check memory
agent.has_memory()  # bool

# Get config
config = agent.get_memory_config()

# Remove memory
agent = agent.remove_memory()
```

#### Local Tools

```python
# Function-based tool
def get_weather(city: str) -> str:
    """Get current weather for a city"""
    return f"Weather in {city}: 72°F, Sunny"

agent.add_tool(get_weather)
agent.add_tool(search_database)

# Tool object
from lyzr import Tool

tool = Tool(
    name="calculate",
    description="Perform mathematical calculations",
    parameters={
        "type": "object",
        "properties": {
            "expression": {
                "type": "string",
                "description": "Math expression to evaluate"
            }
        },
        "required": ["expression"]
    },
    function=lambda expression: str(eval(expression))
)
agent.add_tool(tool)
```

#### Contexts

```python
context = studio.create_context(
    name="company",
    value="Acme Corp - Founded 2020, 50k customers, SaaS platform"
)
agent = agent.add_context(context)

# List contexts
contexts = agent.list_contexts()

# Remove context
agent = agent.remove_context(context)
```

#### RAI Guardrails

```python
from lyzr import PIIType, PIIAction, SecretsAction

policy = studio.create_rai_policy(
    name="SafePolicy",
    description="Content safety guardrails",
    toxicity_threshold=0.3,
    secrets_detection=SecretsAction.MASK,
    pii_detection={
        PIIType.CREDIT_CARD: PIIAction.BLOCK,
        PIIType.EMAIL: PIIAction.REDACT,
    }
)
agent = agent.add_rai_policy(policy)
agent.has_rai_policy()  # bool
agent = agent.remove_rai_policy()
```

#### File Output

```python
agent = agent.enable_file_output()
agent.has_file_output()  # bool
agent = agent.disable_file_output()
```

#### Image Generation

```python
from lyzr.image_models import DallE, Gemini

agent = agent.set_image_model(DallE.DALL_E_3)
# or
agent = agent.set_image_model(Gemini.PRO)

agent.has_image_output()  # bool
agent = agent.disable_image_output()
```

**Available Image Models:**

| Class | Models |
|-------|--------|
| `DallE` | `DALL_E_3`, `DALL_E_2`, `GPT_IMAGE_1`, `GPT_IMAGE_1_5` |
| `Gemini` | `PRO`, `FLASH` |

#### Evaluation Features

```python
# Reflection - reduces hallucinations
agent = agent.enable_reflection()
agent.has_reflection()  # bool
agent = agent.disable_reflection()

# Bias check
agent = agent.enable_bias_check()
agent.has_bias_check()  # bool
agent = agent.disable_bias_check()

# LLM Judge - third-party evaluation
agent = agent.enable_llm_judge()
agent.has_llm_judge()  # bool
agent = agent.disable_llm_judge()

# Groundedness - validate against known facts
agent = agent.add_groundedness_facts([
    "Company was founded in 2020",
    "Headquarters is in San Francisco",
])
agent.has_groundedness()  # bool
agent = agent.remove_groundedness()
```

#### Combined Example

```python
from lyzr import Studio, PIIType, PIIAction, SecretsAction
from lyzr.image_models import DallE

studio = Studio(api_key="your-api-key")

agent = studio.create_agent(
    name="Full-Featured Bot",
    provider="gpt-4o",
    role="Enterprise assistant",
    goal="Help with various tasks securely",
    instructions="Be helpful while maintaining security"
)

agent = agent.add_memory(50)

def search_docs(query: str) -> str:
    """Search internal documentation"""
    return f"Results for: {query}"
agent.add_tool(search_docs)

company_ctx = studio.create_context(name="company", value="Acme Corp - Enterprise software")
agent = agent.add_context(company_ctx)

policy = studio.create_rai_policy(name="EnterprisePolicy",
    description="Enterprise security",
    toxicity_threshold=0.2,
    secrets_detection=SecretsAction.BLOCK,
    pii_detection={PIIType.CREDIT_CARD: PIIAction.BLOCK, PIIType.SSN: PIIAction.BLOCK})
agent = agent.add_rai_policy(policy)

agent = agent.enable_file_output()
agent = agent.set_image_model(DallE.DALL_E_3)
agent = agent.enable_reflection()
agent = agent.enable_bias_check()
agent = agent.add_groundedness_facts(["Product launched in 2020", "Over 1000 enterprise customers"])

response = agent.run("Create a product overview document")
```

---

## 4. Knowledge Bases (RAG)

### 4.1 Knowledge Bases Overview

Knowledge bases enable **Retrieval Augmented Generation (RAG)** by storing and querying documents. When an agent receives a question, it:

1. **Searches** the knowledge base for relevant content
2. **Retrieves** the most relevant chunks
3. **Generates** a response using the retrieved context

#### Supported Document Types

| Type | Method | Description |
|------|--------|-------------|
| PDF | `add_pdf()` | PDF documents |
| DOCX | `add_docx()` | Word documents |
| TXT | `add_txt()` | Plain text files |
| Website | `add_website()` | Web pages with crawling |
| Text | `add_text()` | Raw text strings |

#### Vector Store Providers

| Provider | ID | Description |
|----------|----|-------------|
| Qdrant | `"qdrant"` | Default, high-performance (default) |
| Weaviate | `"weaviate"` | Open-source, GraphQL API |
| PG Vector | `"pg_vector"` | PostgreSQL with vector extension |
| Milvus | `"milvus"` | Scalable, cloud-native |
| Neptune | `"neptune"` | Amazon Neptune |

#### Retrieval Types

| Type | Description |
|------|-------------|
| `basic` | Standard vector similarity search (default) |
| `mmr` | Maximal Marginal Relevance — diverse results |
| `hyde` | Hypothetical Document Embeddings |
| `time_aware` | Time-decay weighted retrieval |

```python
kb = studio.create_knowledge_base(name="my_kb", vector_store="qdrant")

# Add documents
kb.add_pdf("document.pdf")
kb.add_website("https://example.com", max_pages=50)
kb.add_text("Custom content", source="custom")

# Query directly
results = kb.query("search term", top_k=5)
for result in results:
    print(f"{result.score:.2f}: {result.text}")

# Use with agent
response = agent.run("What is the return policy?", knowledge_bases=[kb])
```

### 4.2 Creating Knowledge Bases

#### Function Signature

```python
studio.create_knowledge_base(
    name: str,
    vector_store: str = "qdrant",
    embedding_model: str = "text-embedding-3-large",
    llm_model: str = "gpt-4o",
    description: str = None,
    **kwargs
) -> KnowledgeBase
```

**Name Requirements:**
- Only lowercase letters, numbers, and underscores
- 1-100 characters long
- `"customer_support"` ✓, `"Customer Support"` ✗, `"product-docs"` ✗

#### Examples

```python
# Basic
kb = studio.create_knowledge_base(name="support_docs")

# Full configuration
kb = studio.create_knowledge_base(
    name="enterprise_kb",
    vector_store="qdrant",
    embedding_model="text-embedding-3-large",
    llm_model="gpt-4o",
    description="Enterprise documentation for customer support"
)

# Different vector stores
kb = studio.create_knowledge_base(name="docs_qdrant", vector_store="qdrant")
kb = studio.create_knowledge_base(name="docs_weaviate", vector_store="weaviate")
kb = studio.create_knowledge_base(name="docs_postgres", vector_store="pg_vector")
kb = studio.create_knowledge_base(name="docs_milvus", vector_store="milvus")
kb = studio.create_knowledge_base(name="docs_neptune", vector_store="neptune")
```

#### KnowledgeBase Properties

| Property | Type | Description |
|----------|------|-------------|
| `id` | str | Unique identifier |
| `name` | str | KB name |
| `collection_name` | str | Vector DB collection name |
| `description` | str | KB description |
| `vector_store_provider` | str | Vector store display name |
| `embedding_model` | str | Embedding model name |
| `llm_model` | str | LLM model name |
| `created_at` | str | Creation timestamp |

### 4.3 Adding Documents

#### `add_pdf()`

```python
kb.add_pdf(
    file_path: str,
    chunk_size: int = 1024,
    chunk_overlap: int = 128,
    data_parser: str = None,
    extra_info: str = None
) -> bool
```

```python
kb.add_pdf("document.pdf")
kb.add_pdf("document.pdf", chunk_size=2048, chunk_overlap=256)
kb.add_pdf("manual.pdf", extra_info='{"version": "2.0", "department": "support"}')
```

#### `add_docx()`

```python
kb.add_docx(
    file_path: str,
    chunk_size: int = 1024,
    chunk_overlap: int = 128,
    data_parser: str = "docx2txt",
    extra_info: str = None
) -> bool
```

```python
kb.add_docx("report.docx", chunk_size=1500)
```

#### `add_txt()`

```python
kb.add_txt(
    file_path: str,
    chunk_size: int = 1024,
    chunk_overlap: int = 128,
    data_parser: str = "simple",
    extra_info: str = None
) -> bool
```

```python
kb.add_txt("notes.txt")
```

#### `add_website()`

```python
kb.add_website(
    url: str | List[str],
    source: str = "website",
    max_pages: int = 1,
    max_depth: int = 0,
    chunk_size: int = 1024,
    chunk_overlap: int = 128,
    dynamic_content_wait_secs: int = None,
    crawler_type: str = None
) -> bool
```

```python
# Single page
kb.add_website("https://docs.example.com")

# Crawl multiple pages
kb.add_website("https://docs.example.com", max_pages=50, max_depth=3)

# Multiple URLs
kb.add_website(["https://example.com/page1", "https://example.com/page2"])

# Dynamic content
kb.add_website("https://app.example.com/docs", dynamic_content_wait_secs=10)
```

#### `add_text()`

```python
kb.add_text(
    text: str,
    source: str,
    chunk_size: int = 1024,
    chunk_overlap: int = 128
) -> bool
```

```python
kb.add_text("Q: What is your return policy?\nA: 30-day money-back guarantee.", source="faq")
```

#### Chunking Configuration

**Small chunks (precise retrieval):** `chunk_size=512, chunk_overlap=64` — Best for FAQ, technical docs
**Large chunks (more context):** `chunk_size=2048, chunk_overlap=256` — Best for narrative, legal docs

### 4.4 Querying Knowledge Bases

#### `kb.query()`

```python
kb.query(
    query: str,
    top_k: int = 5,
    retrieval_type: str = "basic",
    score_threshold: float = 0.0,
    lambda_param: float = None,
    time_decay_factor: float = None
) -> List[QueryResult]
```

```python
results = kb.query(
    "How do I reset my password?",
    top_k=5,
    score_threshold=0.5
)
for result in results:
    print(f"Score: {result.score:.2f}, Source: {result.source}, Text: {result.text[:200]}")
```

#### QueryResult Object

| Property | Type | Description |
|----------|------|-------------|
| `text` | str | Retrieved text chunk |
| `score` | float | Relevance score (0.0-1.0) |
| `source` | str | Source document name |
| `metadata` | dict | Additional metadata |
| `id` | str | Document/chunk ID |
| `page` | int | Page number (for PDFs) |
| `chunk_index` | int | Chunk index in document |

#### `kb.with_config()`

```python
kb.with_config(
    top_k: int = 10,
    retrieval_type: str = "basic",
    score_threshold: float = 0.0,
    time_decay_factor: float = 0.4,
    **kwargs
) -> KnowledgeBaseRuntimeConfig
```

```python
# High precision queries
precise_kb = kb.with_config(top_k=3, score_threshold=0.8, retrieval_type="basic")

# Diverse results
diverse_kb = kb.with_config(top_k=10, retrieval_type="mmr")

# Recent content priority
recent_kb = kb.with_config(retrieval_type="time_aware", time_decay_factor=0.7)

# Use in agent.run()
response = agent.run("Question?", knowledge_bases=[precise_kb])
```

### 4.5 Managing Knowledge Bases

#### Get / List

```python
kb = studio.get_knowledge_base("kb_id")
kbs = studio.list_knowledge_bases()
for kb in kbs:
    print(f"{kb.id}: {kb.name} ({kb.vector_store_provider})")
```

#### List Documents

```python
docs = kb.list_documents()
for doc in docs:
    print(f"{doc.id}: {doc.source}")
```

| Property | Type | Description |
|----------|------|-------------|
| `id` | str | Document ID |
| `source` | str | Source identifier/filename |
| `text` | str | Document text (if available) |
| `metadata` | dict | Document metadata |
| `created_at` | str | Creation timestamp |

#### Delete Documents

```python
kb.delete_documents(["doc_123", "doc_456"])

# Delete by pattern
docs = kb.list_documents()
old_docs = [doc.id for doc in docs if "2023" in doc.source]
if old_docs:
    kb.delete_documents(old_docs)
```

#### Reset Knowledge Base

Clears all documents but keeps configuration:

```python
kb.reset()  # Returns bool
```

#### Update Knowledge Base

```python
kb = kb.update(
    description="Updated customer support documentation - Q1 2024",
    meta_data={"version": "2.0"}
)
```

#### Delete Knowledge Base

```python
kb.delete()  # Returns bool
studio.delete_knowledge_base("kb_abc123")
studio.bulk_delete_knowledge_bases(["kb_1", "kb_2"])
```

#### Knowledge Base Properties

```python
kb = studio.get_knowledge_base("kb_id")
print(kb.id, kb.name, kb.description, kb.collection_name)
print(kb.vector_store_provider, kb.embedding_model, kb.llm_model)
print(kb.vector_db_credential_id, kb.embedding_credential_id, kb.llm_credential_id)
print(kb.created_at, kb.updated_at)
```

---

## 5. Memory

### 5.1 Memory Overview

Memory allows agents to maintain conversation context across multiple messages within a session. Messages are stored per session using `session_id`.

#### How Memory Works

1. **Messages are stored** per session using `session_id`
2. **Context is maintained** across multiple `agent.run()` calls
3. **Recent messages** are included in the agent's context window
4. **Older messages** are automatically pruned based on `max_messages`

#### Configuration

| Parameter | Range | Description |
|-----------|-------|-------------|
| `memory` | 1-50 | Number of recent messages to remember |

```python
# At agent creation
agent = studio.create_agent(name="Bot", provider="gpt-4o", memory=30)

# On existing agent
agent = agent.add_memory(max_messages=50)
```

#### Session Management

```python
# Each session has independent memory
agent.run("Hello", session_id="user_1_session")
agent.run("My name is Bob", session_id="user_1_session")
agent.run("Hello", session_id="user_2_session")
agent.run("My name is Carol", session_id="user_2_session")
```

### 5.2 Agent Memory

#### Adding Memory

```python
agent.add_memory(max_messages: int = 10) -> Agent
```

#### Checking Memory Status

```python
agent.has_memory()  # bool

config = agent.get_memory_config()
if config:
    print(f"Max messages: {config['max_messages_context_count']}")
    print(f"Provider: {config['provider']}")
```

#### Removing Memory

```python
agent = agent.remove_memory()
print(agent.has_memory())  # False
```

#### Memory Size Considerations

| Size | Range | Best For |
|------|-------|----------|
| Small | 1-20 | Quick Q&A, single-turn tasks |
| Medium | 20-50 | Typical conversations, support |
| Large | 30-50 | Complex multi-turn tasks, research |

#### Best Practices

```python
# Consistent session per user/conversation
session = f"user_{user_id}_conv_{conversation_id}"
agent.run(msg, session_id=session)

# Appropriate memory size
support_agent = studio.create_agent(..., memory=20)     # Quick support
research_agent = studio.create_agent(..., memory=50)    # Complex research

# Clear session boundaries
def start_new_conversation(user_id: str) -> str:
    import uuid
    return f"user_{user_id}_{uuid.uuid4().hex[:8]}"
```

---

## 6. Tools

### 6.1 Tools Overview

Local tools allow agents to call Python functions during conversations. Two ways to add tools:

#### 1. Simple Function (Recommended)

```python
def get_weather(city: str) -> str:
    """Get current weather for a city"""
    return f"Weather in {city}: Sunny, 72°F"

agent.add_tool(get_weather)
```

The ADK automatically:
- Uses function name as tool name
- Uses docstring as description
- Infers parameters from type hints
- Determines required vs optional from defaults

#### 2. Tool Class (Advanced)

```python
from lyzr.tools import Tool

tool = Tool(
    name="search_products",
    description="Search for products in the catalog by query and optional category",
    parameters={
        "type": "object",
        "properties": {
            "query": {"type": "string", "description": "Search query"},
            "category": {"type": "string", "description": "Product category filter",
                         "enum": ["all", "electronics", "clothing", "home"]}
        },
        "required": ["query"]
    },
    function=search_products
)
agent.add_tool(tool)
```

#### How Local Tools Work

```
User Query → Agent → Decides to use tool → Executes function → Returns result → Agent continues
```

#### Key Components

- **Tool**: Wraps a function for agent use with name, description, parameters (JSON schema), and function
- **ToolRegistry**: Manages multiple tools for an agent
- **LocalToolExecutor**: Handles tool execution with error handling

### 6.2 Creating Tools

#### Simple Function Requirements

```python
def my_function(
    required_param: str,         # Required (no default)
    optional_param: int = 10     # Optional (has default)
) -> str:                        # Return type
    """Short description of what the function does"""
    return "result"
```

**Supported Types:**

| Python Type | JSON Type |
|-------------|-----------|
| `str` | `"string"` |
| `int` | `"integer"` |
| `float` | `"number"` |
| `bool` | `"boolean"` |
| `list` | `"array"` |
| `dict` | `"object"` |
| `Optional[T]` | Type of T |

#### Tool Class Parameters

```python
from lyzr.tools import Tool

tool = Tool(
    name: str,                    # Required: Unique identifier
    description: str,             # Required: What the tool does
    parameters: Dict[str, Any],   # Required: JSON Schema for inputs
    function: Callable = None     # Optional: Python function to execute
)
```

#### Adding Tools to Agents

```python
# Single tool
agent.add_tool(my_tool)

# Multiple tools via registry
from lyzr.tools import ToolRegistry
registry = ToolRegistry()
registry.add(search_tool)
registry.add(order_tool)
for tool in registry.list():
    agent.add_tool(tool)

# At creation time
agent = studio.create_agent(
    name="Assistant",
    provider="gpt-4o",
    tools=[search_tool, order_tool]
)
```

#### Sync and Async Functions

```python
# Synchronous
def get_stock_price(symbol: str) -> float:
    import requests
    response = requests.get(f"https://api.stocks.com/{symbol}")
    return response.json()["price"]

# Asynchronous
async def fetch_user_data(user_id: str) -> dict:
    import aiohttp
    async with aiohttp.ClientSession() as session:
        async with session.get(f"https://api.example.com/users/{user_id}") as resp:
            return await resp.json()
```

### 6.3 Tool Execution

#### Execution Flow

```
1. User sends message → agent.run("Find weather in Tokyo")
2. Agent decides to use tool → "I'll use get_weather"
3. ADK intercepts tool call → LocalToolExecutor handles it
4. Function executes locally → get_weather("Tokyo")
5. Result sent back to agent → "Sunny, 72°F"
6. Agent continues with result → Forms final response
```

#### LocalToolExecutor

```python
from lyzr.tools import ToolRegistry, LocalToolExecutor

registry = ToolRegistry()
registry.add(my_tool)

executor = LocalToolExecutor(registry)
result = await executor.execute("tool_name", {"arg1": "value1"})
```

**The executor never raises exceptions** — all errors are returned as strings so the agent can handle them.

#### Result Serialization

```python
# Dict/list → JSON string
def get_users() -> list:
    return [{"id": 1, "name": "Alice"}]
# Result: '[{"id": 1, "name": "Alice"}]'

# String → returned as-is
def get_greeting(name: str) -> str:
    return f"Hello, {name}!"
# Result: 'Hello, Alice!'

# Other types → converted with str()
def add(a: int, b: int) -> int:
    return a + b
# Result: '8'
```

#### Agent Integration

```python
agent = studio.create_agent(name="Stock Bot", provider="gpt-4o",
    role="Stock price assistant", goal="Provide stock prices")
agent.add_tool(stock_tool)

response = agent.run("What's the price of AAPL?")
# Agent automatically calls get_stock_price("AAPL") internally
```

---

## 7. Contexts

Contexts are key-value pairs that provide persistent background information to agents. Use contexts to inject company information, user preferences, or any data available across all conversations.

### Creating Contexts

```python
context = studio.create_context(
    name: str,   # Context name/key
    value: str   # Context value
)
```

```python
company_ctx = studio.create_context(
    name="company",
    value="TechCorp Inc. - Founded 2015 - SF, CA - Cloud & AI solutions"
)
```

### Getting / Listing Contexts

```python
context = studio.get_context("context_id")
contexts = studio.list_contexts()
for ctx in contexts:
    print(f"{ctx.name}: {ctx.value[:50]}...")
```

### Updating Contexts

```python
context = context.update(value="Updated company information: Now with 500+ employees")

# Via module
updated = studio.contexts.update(context_id="context_id", value="New value")
```

### Deleting Contexts

```python
context.delete()  # Returns bool
studio.contexts.delete("context_id")
```

### Adding Contexts to Agents

```python
# At creation
agent = studio.create_agent(name="Bot", provider="gpt-4o", contexts=[context])

# After creation
context = studio.create_context(name="info", value="Background info")
agent.add_context(context)

# Multiple contexts
agent = studio.create_agent(
    name="Support Bot",
    provider="gpt-4o",
    contexts=[company_ctx, product_ctx, policy_ctx]
)

# Remove context
agent = agent.remove_context(context)
```

### Context Properties

| Property | Type | Description |
|----------|------|-------------|
| `id` | str | Context ID |
| `name` | str | Context name (key) |
| `value` | str | Context value |
| `api_key` | str | Associated API key |
| `created_at` | str | Creation timestamp |
| `updated_at` | str | Last update timestamp |

### Best Practices

- **Structured content**: Well-organized values with clear sections
- **Keep focused**: Relevant information for the specific agent
- **Regular updates**: Refresh dynamic data
- **Clear naming**: `company_info`, `product_catalog`, `user_123_preferences`

---

## 8. RAI Guardrails

### 8.1 RAI Overview

RAI (Responsible AI) guardrails protect agents by filtering harmful content, detecting prompt injection, handling PII, and enforcing topic boundaries.

#### How RAI Works

```
User Input → RAI Pre-check → Agent Processing → RAI Post-check → Response
```

1. **Pre-check**: Scan input for toxicity, injection, PII, etc.
2. **Processing**: Agent generates response (if input passes)
3. **Post-check**: Scan output for policy violations
4. **Response**: Clean, safe response delivered to user

#### RAI Components

| Component | Purpose | Actions |
|-----------|---------|---------|
| **Toxicity** | Detect harmful/offensive content | Block if threshold exceeded |
| **Prompt Injection** | Prevent malicious prompts | Block suspicious inputs |
| **PII Detection** | Find personal information | Block, Redact, or Allow |
| **Secrets Detection** | Find API keys, passwords | Mask or Block |
| **NSFW** | Detect inappropriate content | Block if threshold exceeded |
| **Topic Control** | Enforce topic boundaries | Ban or allow specific topics |
| **Keywords** | Filter specific words | Block messages with keywords |
| **Fairness & Bias** | Detect biased responses | Configurable categories |

#### PII Types

| Type | Description | Example |
|------|-------------|---------|
| `CREDIT_CARD` | Credit/debit card numbers | 4111-1111-1111-1111 |
| `EMAIL` | Email addresses | user@example.com |
| `PHONE` | Phone numbers | +1-555-123-4567 |
| `SSN` | US Social Security Numbers | 123-45-6789 |
| `PERSON` | Person names | John Smith |
| `LOCATION` | Physical locations | 123 Main St, NYC |
| `IP_ADDRESS` | IP addresses | 192.168.1.1 |
| `URL` | Web URLs | https://example.com |
| `DATE_TIME` | Dates and times | 2024-03-15 |

#### Actions

| Action | PII Action | Secrets Action |
|--------|------------|----------------|
| `BLOCK` | Reject entire message | Reject messages containing secrets |
| `REDACT` | Replace with `[REDACTED]` | — |
| `MASK` | — | Replace with asterisks |
| `DISABLED` | Allow through unchanged | Allow through unchanged |

### 8.2 Creating RAI Policies

#### Function Signature

```python
studio.create_rai_policy(
    name: str,
    description: str,
    toxicity_threshold: float = 0.4,
    prompt_injection: bool = False,
    secrets_detection: SecretsAction = SecretsAction.DISABLED,
    pii_detection: Dict[PIIType, PIIAction] = None,
    banned_topics: List[str] = None,
    nsfw_check: bool = False,
    nsfw_threshold: float = 0.8,
    allowed_topics: Dict[str, Any] = None,
    keywords: Dict[str, Any] = None,
    fairness_and_bias: Dict[str, Any] = None
) -> RAIPolicy
```

#### Enums

```python
from lyzr.rai import PIIType, PIIAction, SecretsAction

# PIIType
PIIType.CREDIT_CARD, PIIType.EMAIL, PIIType.PHONE, PIIType.SSN,
PIIType.PERSON, PIIType.LOCATION, PIIType.IP_ADDRESS, PIIType.URL, PIIType.DATE_TIME

# PIIAction
PIIAction.BLOCK, PIIAction.REDACT, PIIAction.DISABLED

# SecretsAction
SecretsAction.MASK, SecretsAction.BLOCK, SecretsAction.DISABLED
```

#### Full-Featured Policy

```python
policy = studio.create_rai_policy(
    name="Comprehensive",
    description="Full safety coverage",
    toxicity_threshold=0.3,
    prompt_injection=True,
    secrets_detection=SecretsAction.MASK,
    pii_detection={
        PIIType.CREDIT_CARD: PIIAction.BLOCK,
        PIIType.SSN: PIIAction.BLOCK,
        PIIType.EMAIL: PIIAction.REDACT,
        PIIType.PHONE: PIIAction.REDACT,
        PIIType.PERSON: PIIAction.DISABLED
    },
    banned_topics=["politics", "religion", "competitors"],
    nsfw_check=True,
    nsfw_threshold=0.8,
    allowed_topics={"enabled": True, "topics": ["customer_support", "products", "billing"]},
    keywords={"enabled": True, "keywords": ["banned_word1", "banned_word2"]},
    fairness_and_bias={"enabled": True, "categories": ["gender", "race", "age"]}
)
```

#### Getting / Updating / Deleting Policies

```python
policy = studio.get_rai_policy("policy_id")
policies = studio.list_rai_policies()

policy = policy.update(description="Updated description",
    toxicity_check={"enabled": True, "threshold": 0.3})

policy.delete()  # Returns bool
studio.rai.delete_policy("policy_id")
```

#### Applying to Agents

```python
# At creation
agent = studio.create_agent(name="Safe Bot", provider="gpt-4o", rai_policy=policy)

# After creation
agent.add_rai_policy(policy)
agent.has_rai_policy()  # bool
agent.remove_rai_policy()
```

### 8.3 RAI Features

#### Toxicity Detection

```python
policy = studio.create_rai_policy(name="ToxicityFilter",
    toxicity_threshold=0.4)  # 0.0 = strictest, 1.0 = disabled
```

| Threshold | Strictness | Use Case |
|-----------|------------|----------|
| 0.1-0.2 | Very strict | Children's content, healthcare |
| 0.3-0.4 | Strict | Customer service, public apps |
| 0.5-0.6 | Moderate | Internal tools, adult apps |
| 0.7-0.9 | Relaxed | Research, content analysis |

#### Prompt Injection Detection

```python
policy = studio.create_rai_policy(name="InjectionProtection",
    prompt_injection=True)

# With custom threshold
policy.update(prompt_injection={"enabled": True, "threshold": 0.3})
```

Detects: instruction overrides, role manipulation, system prompt extraction, jailbreak attempts.

#### PII Detection

```python
policy = studio.create_rai_policy(name="PIIProtection",
    pii_detection={
        PIIType.CREDIT_CARD: PIIAction.BLOCK,
        PIIType.SSN: PIIAction.BLOCK,
        PIIType.EMAIL: PIIAction.REDACT,
        PIIType.PHONE: PIIAction.REDACT,
        PIIType.PERSON: PIIAction.DISABLED
    })
```

#### Secrets Detection

```python
policy = studio.create_rai_policy(name="SecretsProtection",
    secrets_detection=SecretsAction.MASK)
```

Detects: API keys, access tokens, passwords, private keys, DB connection strings, JWT tokens.

#### NSFW Detection

```python
policy = studio.create_rai_policy(name="NSFWFilter",
    nsfw_check=True, nsfw_threshold=0.8)
```

#### Topic Control

```python
# Banned topics (blocklist)
policy = studio.create_rai_policy(name="TopicRestricted",
    banned_topics=["politics", "religion", "competitors", "legal_advice"])

# Allowed topics (allowlist)
policy = studio.create_rai_policy(name="OnTopicOnly",
    allowed_topics={"enabled": True, "topics": ["product_information", "customer_support"]})
```

#### Fairness & Bias Detection

```python
policy = studio.create_rai_policy(name="FairResponses",
    fairness_and_bias={"enabled": True,
        "categories": ["gender", "race", "age", "disability", "religion"]})
```

---

## 9. Structured Outputs

Structured outputs let you define the exact shape of agent responses using **Pydantic models**. The agent returns validated, type-safe data instead of free-form text.

### Defining Output Models

```python
from pydantic import BaseModel, Field
from typing import Optional, List
from enum import Enum

# Basic model
class Person(BaseModel):
    name: str = Field(description="Full name")
    age: int = Field(description="Age in years")
    email: str = Field(description="Email address")

# With descriptions
class OrderSummary(BaseModel):
    order_id: str = Field(description="Unique order identifier")
    total: float = Field(description="Total amount in USD")
    items: int = Field(description="Number of items ordered")
    status: str = Field(description="Current order status")

# With default values
class UserPreferences(BaseModel):
    theme: str = Field(default="light", description="UI theme")
    notifications: bool = Field(default=True, description="Enable notifications")

# Nested models
class Address(BaseModel):
    street: str = Field(description="Street address")
    city: str = Field(description="City name")

class Company(BaseModel):
    name: str = Field(description="Company name")
    headquarters: Address = Field(description="HQ address")

# With enums
class Priority(str, Enum):
    LOW = "low"; MEDIUM = "medium"; HIGH = "high"; URGENT = "urgent"

class Ticket(BaseModel):
    title: str = Field(description="Ticket title")
    priority: Priority = Field(description="Priority level")

# Optional fields
class Review(BaseModel):
    rating: int = Field(description="Rating 1-5")
    comment: Optional[str] = Field(default=None, description="Optional comment")
```

### Using Structured Outputs

```python
# Create agent with response model
agent = studio.create_agent(
    name="Analyzer",
    provider="gpt-4o",
    response_model=Analysis
)

# Run returns typed Pydantic model
result: Analysis = agent.run("Analyze this text")
print(result.sentiment)
print(result.confidence)

# With knowledge bases
response = agent.run("What is our return policy?",
    knowledge_bases=[kb], response_format=Answer)
answer = response.structured_output

# With sessions (memory)
response = agent.run("Summarize our discussion",
    session_id="planning_session", response_format=ConversationSummary)
summary = response.structured_output
```

### Error Handling

```python
from pydantic import ValidationError

try:
    response = agent.run(text, response_format=MyModel)
    data = response.structured_output
except ValidationError as e:
    print(f"Validation error: {e}")
```

### Supported Providers

| Provider | Model | Support |
|----------|-------|---------|
| OpenAI | gpt-4o, gpt-4o-mini | Excellent |
| OpenAI | gpt-4-turbo | Good |
| Anthropic | claude-3.5-sonnet | Good |
| Google | gemini-1.5-pro | Good |

---

## 10. File & Image Output

### 10.1 File & Image Overview

Enable agents to generate files (PDFs, DOCX, CSV) and images during conversations. Outputs are returned as downloadable `Artifact` objects.

#### Quick Start

```python
from lyzr import Studio
from lyzr.image_models import Gemini, DallE

# File generation
file_agent = studio.create_agent(name="Report Generator",
    provider="gpt-4o", file_output=True)

response = file_agent.run("Create a Q4 sales report in PDF format")
if response.has_files():
    for file in response.files:
        print(f"Generated: {file.name} ({file.format_type})")
        file.download("./reports/q4_sales.pdf")

# Image generation
image_agent = studio.create_agent(name="Image Creator",
    provider="gpt-4o", image_model=Gemini.PRO)

response = image_agent.run("Create an image of a futuristic cityscape")
if response.has_files():
    for img in response.files:
        print(f"Image: {img.url}")
        img.download("./images/city.png")
```

#### Artifact Class

| Property | Type | Description |
|----------|------|-------------|
| `name` | str | File name |
| `url` | str | Download URL |
| `format_type` | str | File format (pdf, docx, png, etc.) |
| `artifact_id` | str | Unique artifact identifier |

```python
artifact.download(save_path: str)  # Download to local file
```

#### Working with Artifacts

```python
response = agent.run("Create documents and images")

# Check for files
if response.has_files():
    print(f"Files generated: {len(response.files)}")

# Filter by type
pdfs = [f for f in response.files if f.format_type == "pdf"]
images = [f for f in response.files if f.format_type == "image"]

# Batch download
for artifact in response.files:
    artifact.download(f"./output/{artifact.name}")
```

### 10.2 File Generation

#### Supported File Formats

| Format | Extension | Description |
|--------|-----------|-------------|
| PDF | .pdf | Portable Document Format |
| DOCX | .docx | Microsoft Word Document |
| CSV | .csv | Comma-Separated Values |
| XLSX | .xlsx | Microsoft Excel Spreadsheet |
| PPTX | .pptx | Microsoft PowerPoint |
| TXT | .txt | Plain Text |
| HTML | .html | HTML Document |
| JSON | .json | JSON Data File |

#### Enabling File Output

```python
# At creation
agent = studio.create_agent(name="Doc Generator", provider="gpt-4o", file_output=True)

# Update existing
agent = agent.update(file_output=True)
agent = studio.get_agent("agent_id").update(file_output=True)
```

### 10.3 Image Generation

#### Image Models

```python
from lyzr.image_models import Gemini, DallE

# Google Gemini
Gemini.PRO    # gemini/gemini-3-pro-image-preview — High quality
Gemini.FLASH  # gemini/gemini-2.5-flash-image — Fast generation

# OpenAI DALL-E
DallE.DALL_E_3      # dall-e-3 — Highest quality
DallE.DALL_E_2      # dall-e-2 — Standard quality
DallE.GPT_IMAGE_1   # gpt-image-1 — GPT-based
DallE.GPT_IMAGE_1_5 # gpt-image-1.5 — Enhanced GPT-based
```

#### Model Comparison

| Model | Quality | Speed | Best For |
|-------|---------|-------|----------|
| `Gemini.PRO` | High | Moderate | Professional imagery |
| `Gemini.FLASH` | Good | Fast | Quick iterations |
| `DallE.DALL_E_3` | Highest | Moderate | Premium images |
| `DallE.DALL_E_2` | Good | Fast | Standard images |

#### Enabling Image Generation

```python
from lyzr.image_models import Gemini, DallE

# At creation
agent = studio.create_agent(name="Image Creator", provider="gpt-4o",
    image_model=Gemini.PRO)

# Change model
agent = agent.set_image_model(DallE.DALL_E_3)
```

#### Combined File & Image Output

```python
from lyzr.image_models import Gemini

agent = studio.create_agent(name="Content Creator", provider="gpt-4o",
    file_output=True, image_model=Gemini.PRO)

response = agent.run("Create a product brochure with images")

for artifact in response.files:
    if artifact.format_type == "pdf":
        artifact.download("./brochures/smartphone.pdf")
    elif artifact.format_type == "image":
        artifact.download(f"./images/{artifact.name}")
```

---

## 11. Streaming

Stream agent responses chunk by chunk for real-time output.

### Enabling Streaming

```python
# Non-streaming (default)
response = agent.run("Hello")
print(response.response)

# Streaming
for chunk in agent.run("Hello", stream=True):
    print(chunk.content, end="", flush=True)
```

### AgentStream Object

| Property | Type | Description |
|----------|------|-------------|
| `content` | str | Accumulated content so far |
| `delta` | str | New content in this chunk |
| `done` | bool | True if this is the final chunk |
| `session_id` | str | Session identifier |
| `chunk_index` | int | Index of this chunk |
| `metadata` | dict | Chunk-specific metadata |
| `structured_data` | BaseModel | Parsed structured output (final chunk only) |
| `artifact_files` | List[Artifact] | Generated files (final chunk only) |

### Basic Streaming

```python
# Print as received
for chunk in agent.run("Explain quantum computing", stream=True):
    print(chunk.content, end="", flush=True)

# Collect full response
full_response = ""
for chunk in agent.run("Write a poem", stream=True):
    full_response += chunk.content

# Using list()
chunks = list(agent.run("Tell me a joke", stream=True))
final_chunk = chunks[-1]
print(f"Done: {final_chunk.done}")  # True
```

### Streaming with Sessions

```python
session_id = "chat_session_123"

for chunk in agent.run("Hello, my name is Alice", session_id=session_id, stream=True):
    print(chunk.content, end="", flush=True)

for chunk in agent.run("What's my name?", session_id=session_id, stream=True):
    print(chunk.content, end="", flush=True)
```

### Streaming with File Output

```python
agent = studio.create_agent(name="Report Generator", provider="gpt-4o", file_output=True)

final_chunk = None
for chunk in agent.run("Create a brief report as PDF", stream=True):
    print(chunk.content, end="", flush=True)
    if chunk.done:
        final_chunk = chunk

if final_chunk and final_chunk.has_files():
    for file in final_chunk.files:
        file.download(f"./output/{file.name}")
```

### Streaming with Structured Output

```python
final_chunk = None
for chunk in agent.run("Summarize the benefits of exercise", stream=True,
    response_format=Summary):
    print(chunk.content, end="", flush=True)
    if chunk.done:
        final_chunk = chunk

if final_chunk and final_chunk.structured_data:
    summary = final_chunk.structured_data
    print(f"\nTitle: {summary.title}")
```

### UI Integration (Flask SSE)

```python
from flask import Flask, Response

app = Flask(__name__)

@app.route("/chat")
def chat():
    def generate():
        for chunk in agent.run("Hello!", stream=True):
            yield f"data: {chunk.content}\n\n"
        yield "data: [DONE]\n\n"
    return Response(generate(), mimetype="text/event-stream")
```

### When to Use Streaming

| Use Case | Streaming | Non-Streaming |
|----------|-----------|---------------|
| Chatbot UI | Yes | — |
| Long responses | Yes | — |
| Real-time feedback | Yes | — |
| Background processing | — | Yes |
| Quick responses | — | Yes |
| File/Image only | — | Yes |

---

## 12. Providers & Models

### Provider Formats

```python
# Short format — auto-resolves
agent = studio.create_agent(provider="gpt-4o")           # → OpenAI
agent = studio.create_agent(provider="claude-sonnet-4-5") # → Anthropic

# Full format — explicit
agent = studio.create_agent(provider="openai/gpt-4o")
agent = studio.create_agent(provider="anthropic/claude-sonnet-4-5")
agent = studio.create_agent(provider="google/gemini-2.5-pro")
```

### Provider Aliases

| Alias | Resolves To |
|-------|-------------|
| `openai` | OpenAI |
| `anthropic` | Anthropic |
| `google`, `gemini` | Google |
| `groq` | Groq |
| `perplexity` | Perplexity |
| `aws-bedrock`, `bedrock`, `aws` | AWS Bedrock |

### OpenAI

**Credential ID:** `lyzr_openai`

| Model | Capability | Speed | Context | Type |
|-------|-----------|-------|---------|------|
| gpt-4o | 4/5 | 4/5 | 128K | — |
| gpt-4o-mini | 2/5 | 5/5 | 128K | — |
| gpt-4.1 | 5/5 | 3/5 | 1M | — |
| gpt-5 | 4/5 | 2/5 | 400K | Reasoning |
| gpt-5-mini | 2/5 | 4/5 | 400K | Reasoning |
| gpt-5.2 | 5/5 | 2/5 | 400K | Reasoning |
| o3 | 3/5 | 4/5 | 128K | Reasoning |
| o4-mini | 2/5 | 5/5 | 128K | Reasoning |

### Anthropic

**Credential ID:** `lyzr_anthropic`

| Model | Capability | Speed | Context | Type |
|-------|-----------|-------|---------|------|
| claude-sonnet-4-5 | 4/5 | 4/5 | 200K | — |
| claude-opus-4-5 | 4/5 | 3/5 | 200K | Reasoning |
| claude-3-7-sonnet-latest | 4/5 | 4/5 | 200K | — |
| claude-3-5-haiku-latest | 3/5 | 5/5 | 200K | — |

### Google

**Credential ID:** `lyzr_google`

| Model | Capability | Speed | Context | Type |
|-------|-----------|-------|---------|------|
| gemini-2.0-flash | 3/5 | 5/5 | 1M | — |
| gemini-2.5-pro | 4/5 | 4/5 | 1M | Reasoning |
| gemini-2.5-flash | 4/5 | 4/5 | 1M | Reasoning |
| gemini-3-pro-preview | 5/5 | 4/5 | 1M | Reasoning |

### Groq

**Credential ID:** `lyzr_groq`

| Model | Capability | Speed | Context |
|-------|-----------|-------|---------|
| llama-3.3-70b-versatile | 2/5 | 5/5 | 128K |
| llama-4-maverick-17b-128e-instruct | 3/5 | 5/5 | 1M |
| gpt-oss-120b | 3/5 | 5/5 | 131K |
| kimi-k2-instruct | 2/5 | 4/5 | 256K |

### Perplexity

**Credential ID:** `lyzr_perplexity`

| Model | Capability | Speed | Context |
|-------|-----------|-------|---------|
| sonar | 2/5 | 4/5 | 128K |
| sonar-pro | 3/5 | 3/5 | 128K |
| sonar-reasoning-pro | 4/5 | 3/5 | 128K |
| sonar-deep-research | 4/5 | 4/5 | 128K |

### AWS Bedrock

**Credential ID:** `lyzr_aws-bedrock`

| Model | Capability | Speed | Context |
|-------|-----------|-------|---------|
| amazon.nova-pro-v1:0 | 3/5 | 4/5 | 300K |
| anthropic.claude-3-7-sonnet-20250219-v1:0 | 4/5 | 4/5 | 200K |
| meta.llama3-3-70b-instruct-v1:0 | 4/5 | 3/5 | 128K |
| mistral.mistral-large-2402-v1:0 | 4/5 | 3/5 | 64K |

### Custom Credentials

```python
agent = studio.create_agent(
    name="Custom Agent",
    provider="gpt-4o",
    llm_credential_id="my_custom_openai_credential"
)
```

### Choosing a Model

| Use Case | Recommended Models |
|----------|-------------------|
| General assistant | `gpt-4o`, `claude-sonnet-4-5`, `gemini-2.5-pro` |
| Fast responses | `gpt-4o-mini`, `gemini-2.0-flash`, `llama-3.3-70b` |
| Complex reasoning | `gpt-5`, `claude-opus-4-5`, `o3` |
| Large context | `gemini-2.5-pro` (1M), `gpt-4.1` (1M) |
| Research tasks | `sonar-deep-research`, `sonar-reasoning-pro` |
| Cost-effective | `gpt-4o-mini`, `gemini-2.0-flash-lite` |

---

## 13. Response Types

All response objects returned by agent execution.

### AgentResponse

Main response object returned by `agent.run()` (non-streaming).

| Property | Type | Description |
|----------|------|-------------|
| `response` | str | Agent's text response |
| `session_id` | str | Session identifier |
| `message_id` | str | Unique message ID |
| `metadata` | dict | Additional metadata (tokens, timing) |
| `tool_calls` | List[dict] | Tools called during execution |
| `raw_response` | dict | Raw API response |
| `artifact_files` | List[Artifact] | Generated files |

```python
response = agent.run("Create a summary")
print(response.response)
print(f"Session: {response.session_id}")

if response.has_files():
    for artifact in response.files:
        artifact.download(f"./downloads/{artifact.name}")

data = response.to_dict()  # Convert to dictionary
```

### AgentStream

A single chunk from a streaming response.

| Property | Type | Description |
|----------|------|-------------|
| `content` | str | Accumulated content so far |
| `delta` | str | New text added in this chunk |
| `done` | bool | True if this is the final chunk |
| `session_id` | str | Session identifier |
| `chunk_index` | int | Index of this chunk |
| `metadata` | dict | Chunk-specific metadata |
| `structured_data` | BaseModel | Parsed Pydantic model (final chunk) |
| `artifact_files` | List[Artifact] | Generated files (final chunk) |

### Artifact

Represents a generated file.

| Property | Type | Description |
|----------|------|-------------|
| `name` | str | File name (e.g., "report.pdf") |
| `url` | str | Download URL |
| `format_type` | str | File format (pdf, docx, png, csv) |
| `artifact_id` | str | Unique identifier |

```python
artifact.download(save_path: str)  # Download to local file
```

### TaskResponse

Response from creating a long-running task.

| Property | Type | Description |
|----------|------|-------------|
| `task_id` | str | Unique task identifier |
| `status` | str | Status (pending, running, completed, failed) |
| `session_id` | str | Associated session ID |

### TaskStatus

Status of a long-running task.

| Property | Type | Description |
|----------|------|-------------|
| `task_id` | str | Task identifier |
| `status` | str | Current status |
| `result` | AgentResponse | Result if completed |
| `error` | str | Error message if failed |
| `progress` | float | Progress percentage (0-100) |

---

## 14. Exceptions & Error Handling

### Exception Hierarchy

```
LyzrError (base)
├── AuthenticationError     # Invalid/missing API key
├── ValidationError         # Invalid input parameters
├── NotFoundError           # Resource not found (404)
├── RateLimitError          # Rate limit exceeded (429)
├── APIError                # General API errors
├── TimeoutError            # Request timeout
├── InvalidResponseError    # Response parsing/validation failed
└── ToolNotFoundError       # Local tool not found
```

### LyzrError (Base)

| Property | Type | Description |
|----------|------|-------------|
| `message` | str | Human-readable error message |
| `status_code` | int | HTTP status code (if applicable) |
| `response` | dict | Raw API response (if available) |

### Error Handling Patterns

#### Comprehensive Handler

```python
from lyzr.exceptions import (
    LyzrError, AuthenticationError, ValidationError, NotFoundError,
    RateLimitError, APIError, TimeoutError, InvalidResponseError, ToolNotFoundError
)

def safe_agent_run(agent, message):
    try:
        return agent.run(message)
    except AuthenticationError:
        print("Authentication failed. Check your API key.")
    except ValidationError as e:
        print(f"Invalid input: {e.message}")
    except NotFoundError:
        print("Resource not found.")
    except RateLimitError:
        print("Rate limit exceeded. Please wait and retry.")
    except TimeoutError:
        print("Request timed out.")
    except InvalidResponseError as e:
        print(f"Invalid response: {e.message}")
    except ToolNotFoundError as e:
        print(f"Tool error: {e.message}")
    except APIError as e:
        print(f"API error ({e.status_code}): {e.message}")
    except LyzrError as e:
        print(f"ADK error: {e.message}")
    return None
```

#### Retry with Exponential Backoff

```python
import time
from lyzr.exceptions import RateLimitError, TimeoutError, APIError

def run_with_retry(agent, message, max_retries=3):
    last_error = None
    for attempt in range(max_retries):
        try:
            return agent.run(message)
        except (RateLimitError, TimeoutError) as e:
            last_error = e
            wait_time = 2 ** attempt
            print(f"Attempt {attempt + 1} failed. Retrying in {wait_time}s...")
            time.sleep(wait_time)
        except APIError as e:
            if e.status_code and e.status_code >= 500:
                last_error = e
                wait_time = 2 ** attempt
                print(f"Server error. Retrying in {wait_time}s...")
                time.sleep(wait_time)
            else:
                raise
    raise last_error
```

#### Fallback Strategy

```python
from lyzr.exceptions import APIError, TimeoutError

def run_with_fallback(primary_agent, fallback_agent, message):
    try:
        return primary_agent.run(message)
    except (APIError, TimeoutError) as e:
        print(f"Primary agent failed: {e.message}")
        print("Trying fallback agent...")
        return fallback_agent.run(message)
```

---

## Appendix: Quick Reference

### Common Imports

```python
from lyzr import Studio
from lyzr.rai import PIIType, PIIAction, SecretsAction
from lyzr.tools import Tool, ToolRegistry, LocalToolExecutor
from lyzr.image_models import Gemini, DallE
from lyzr.exceptions import (
    LyzrError, AuthenticationError, ValidationError, NotFoundError,
    RateLimitError, APIError, TimeoutError, InvalidResponseError, ToolNotFoundError
)
from pydantic import BaseModel, Field
from typing import Optional, List
```

### Key Code Patterns

| Pattern | Code |
|---------|------|
| Install | `pip install lyzr-adk` |
| Initialize | `studio = Studio(api_key="sk-xxx")` |
| Create agent | `agent = studio.create_agent(name="...", provider="gpt-4o", ...)` |
| Run agent | `response = agent.run("message")` |
| Stream | `for chunk in agent.run("msg", stream=True):` |
| Add tool | `agent.add_tool(my_function)` |
| Add memory | `agent = agent.add_memory(30)` |
| Add context | `agent = agent.add_context(ctx)` |
| Add RAI | `agent = agent.add_rai_policy(policy)` |
| Create KB | `kb = studio.create_knowledge_base(name="kb_name")` |
| Add doc to KB | `kb.add_pdf("file.pdf")` |
| Query KB | `results = kb.query("question", top_k=5)` |
| Use KB with agent | `agent.run("q", knowledge_bases=[kb])` |
| Structured output | `agent = studio.create_agent(..., response_model=MyModel)` |
| File output | `agent = studio.create_agent(..., file_output=True)` |
| Image output | `agent = studio.create_agent(..., image_model=Gemini.PRO)` |
| Context manager | `with Studio(api_key="sk-xxx") as studio:` |

### Environment Variables

| Variable | Description |
|----------|-------------|
| `LYZR_API_KEY` | API key for authentication |