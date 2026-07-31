# HiDevs Agent Builder

## Project Knowledge Base & Implementation Direction

> **Purpose:** This document consolidates the project understanding, decisions, requirements, architecture, and implementation direction for the HiDevs Agent Builder. It is intended to let a new engineer or AI assistant begin work without repeating earlier discovery.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Technology Stack](#2-technology-stack)
3. [Confirmed Requirements](#3-confirmed-requirements)
4. [Agent-Building Lifecycle](#4-agent-building-lifecycle)
5. [Architecture Interpretation and Security](#5-architecture-interpretation-and-security)
6. [Recommended System Architecture](#6-recommended-system-architecture)
7. [User Workflow](#7-user-workflow)
8. [Deliverables Before Implementation](#8-deliverables-before-implementation)
9. [Prototype Review](#9-prototype-review)
10. [Lyzr Integration Understanding](#10-lyzr-integration-understanding)
11. [Overall Vision and Responsibilities](#11-overall-vision-and-responsibilities)

---

## 1. Project Overview

HiDevs Agent Builder is an internal feature for the **HiDevs** website. It is a web-based developer experience that sits on top of **Lyzr**.

The project is **not** an AI framework and does not implement agent orchestration itself. Lyzr remains the underlying agent platform; HiDevs provides the primary interface for configuring, generating, and monitoring agents.

### Core User Journey

1. A developer opens the HiDevs website.
2. The developer navigates to the Agent Builder.
3. The developer edits an agent configuration.
4. The developer selects **Generate**.
5. HiDevs sends the configuration to Lyzr through its backend.
6. Lyzr creates or builds the agent.
7. Build status and generated-agent information are returned.
8. HiDevs displays the result.

```mermaid
flowchart TD
    A[Developer] --> B[HiDevs Agent Builder]
    B --> C[HiDevs Backend]
    C --> D[Lyzr Agent Platform]
    D --> E[Build Status and Agent Details]
    E --> F[HiDevs Interface]
```

---

## 2. Technology Stack

| Layer | Technology |
| --- | --- |
| Frontend | Next.js |
| Backend | Node.js with Express.js |
| Agent platform | Lyzr |
| LLM providers | OpenAI, Claude, Gemini, and other supported providers |

Multiple LLM providers are acceptable, as confirmed by the manager.

---

## 3. Confirmed Requirements

### 3.1 Lyzr Integration

- The application must create agents using Lyzr.
- The backend communicates with Lyzr through its SDK and/or REST APIs.
- HiDevs does **not** implement agent orchestration.
- Users should not need to open Lyzr Studio directly.

### 3.2 Generate Workflow

```mermaid
flowchart TD
    A[User edits configuration] --> B[Generate]
    B --> C[Express backend receives configuration]
    C --> D[Configuration is validated and translated to the Lyzr request format]
    D --> E[Lyzr creates/builds the agent]
    E --> F[Build status and resulting agent information are returned]
    F --> G[Frontend displays the output]
```

### 3.3 Template Support

For the MVP, the builder supports **exactly one template**.

The design should allow multiple templates to be added in the future.

### 3.4 Configuration Format and Build Specification

The manager specifically requested a **Python (`.py`) configuration file** to provide a VS Code-like developer experience. Forms and YAML were considered, but Python configuration is the final decision.

The configuration file is the **complete build specification** submitted to Lyzr. It must capture the decisions in the Agent-Building Lifecycle: requirements, agent type, inputs and outputs, role, instructions, model, knowledge, memory, tools, workflow, guardrails, planning, optional multi-agent design, approvals, monitoring, evaluation, and deployment.

In other words, the lifecycle is not separate documentation that Lyzr ignores. The HiDevs editor exposes it as structured configuration; the backend validates and translates that configuration into the Lyzr build request.

```mermaid
flowchart TD
    A[Agent-Building Lifecycle Decisions] --> B["agent.py configuration file"]
    B --> C[HiDevs validation and translation]
    C --> D[Lyzr build request]
    D --> E[Lyzr builds the agent]
```

The file is declarative, not arbitrary executable Python. Users edit approved values in an agent definition rather than authoring program logic.

---

## 4. Agent-Building Lifecycle

Lyzr needs the following information and design decisions to build an agent effectively. Each phase must be represented by a corresponding field or section in the submitted `agent.py` configuration, whether it is active in the MVP or reserved as a supported future extension.

The lifecycle therefore defines the **configuration schema**, not merely a recommended engineering process.

### 4.1 Phase 1: Requirement Analysis

Define the problem before writing code. Capture answers to questions such as:

- What is the purpose of the agent?
- Who will use it?
- What input will users provide?
- What output should it generate?
- Does it need memory?
- Does it need internet access?
- Does it need to call APIs?
- Does it need to use documents?
- Does it need to perform actions automatically?

**Example**

```text
User uploads a medical report.
The agent analyses it.
The agent answers questions.
The agent books a doctor if required.
```

This becomes the requirement document for the agent.

### 4.2 Phase 2: Identify the Agent Type

Choose the appropriate architecture.

#### Simple Chat Agent

```mermaid
flowchart LR
    A[User] --> B[LLM] --> C[Response]
```

#### Retrieval-Augmented Generation (RAG) Agent

```mermaid
flowchart TD
    A[User] --> B[Knowledge Base]
    B --> C[Retriever]
    C --> D[LLM]
    D --> E[Response]
```

#### Tool Agent

```mermaid
flowchart TD
    A[User] --> B[LLM]
    B --> C[Tool Selection]
    C --> D[Execute Tool]
    D --> E[LLM]
    E --> F[Response]
```

#### Multi-Agent System

```mermaid
flowchart TD
    A[Coordinator] --> B[Research Agent]
    A --> C[Analysis Agent]
    A --> D[Writing Agent]
    B --> E[Final Output]
    C --> E
    D --> E
```

### 4.3 Phase 3: Define Inputs and Outputs

Specify exactly what the agent accepts and returns.

| Inputs | Outputs |
| --- | --- |
| Text | Summary |
| Image | Recommendation |
| PDF | JSON |
| Audio | Database update |
| — | Email |

### 4.4 Phase 4: Define the Agent Role

Every AI agent requires a clear identity. Examples:

- `You are an HR Assistant.`
- `You are a Financial Advisor.`
- `You are a Doctor Assistant.`

The role determines how the LLM behaves.

### 4.5 Phase 5: Prompt Engineering

The prompt is the agent's primary behavioral specification. It should define:

- Identity
- Goals
- Rules
- Restrictions
- Tone
- Output format
- Safety constraints

**Example**

```text
You are an expert doctor.

Always answer professionally.

If confidence is below 70%, recommend consulting a physician.

Never invent medicines.

Always cite evidence.
```

### 4.6 Phase 6: Choose the Model

Potential models include:

- GPT-5.5
- Claude
- Gemini
- Llama
- DeepSeek
- Mistral

Selection factors include cost, speed, accuracy, context window, and function-calling support.

### 4.7 Phase 7: Connect Knowledge Sources

When external knowledge is required, connect the agent to suitable sources, including:

- PDFs
- Databases
- Websites
- Vector databases
- SQL
- APIs
- SharePoint
- Google Drive

This is commonly implemented through RAG.

### 4.8 Phase 8: Add Memory

Determine whether the agent should remember information.

| Memory type | Example use |
| --- | --- |
| Short-term | Current conversation |
| Long-term | User preferences |
| Episodic | Past interactions |
| Semantic | Stored facts |

Examples of information to remember:

- User name
- Company
- Favourite language
- Previous reports

### 4.9 Phase 9: Add Tools

Tools expand what an agent can accomplish. Examples include:

- Calculator
- Weather API
- Email
- Calendar
- SQL
- Python
- Browser
- PDF reader
- OCR
- Speech-to-text
- Translation

```mermaid
flowchart TD
    A[Question] --> B{Need a tool?}
    B -- No --> C[Respond]
    B -- Yes --> D[Run tool]
    D --> E[Return result]
    E --> F[LLM explains result]
```

### 4.10 Phase 10: Decision Engine

The agent's reasoning loop determines whether it should:

- Answer directly
- Search for information
- Use memory
- Call an API
- Ask a follow-up question

This decision loop is central to agentic behavior.

### 4.11 Phase 11: Workflow Design

Define the execution sequence.

```mermaid
flowchart TD
    A[User] --> B[Input Validation]
    B --> C[Safety Check]
    C --> D[Planning]
    D --> E[Retrieve Knowledge]
    E --> F[Tool Calls]
    F --> G[Reasoning]
    G --> H[Generate Response]
    H --> I[Validation]
    I --> J[Return Answer]
```

### 4.12 Phase 12: Add Guardrails

Guardrails prevent incorrect or unsafe behavior. Examples include:

- Prompt-injection protection
- Hallucination checks
- Toxicity filtering
- PII masking
- Output validation
- Permission checks
- Rate limiting

### 4.13 Phase 13: Planning Module

Complex agents can create a plan before acting.

**Example**

```text
User: "Plan my Europe trip."

Plan:
1. Collect budget.
2. Identify countries.
3. Check visa requirements.
4. Estimate costs.
5. Build itinerary.
```

The agent executes after it has formed the plan.

### 4.14 Phase 14: Multi-Agent Collaboration (Optional)

Larger systems can split work among focused agents.

```mermaid
flowchart TD
    A[Coordinator] --> B[Research Agent]
    A --> C[Coding Agent]
    A --> D[Testing Agent]
    A --> E[Documentation Agent]
    A --> F[Reviewer Agent]
```

Each agent has a focused responsibility.

### 4.15 Phase 15: Human Approval (Optional)

Sensitive actions should include a human-in-the-loop approval step, particularly for:

- Sending emails
- Making payments
- Deleting records
- Deploying code

```mermaid
flowchart TD
    A[Generate Action] --> B[Ask User]
    B --> C{Approved?}
    C -- Yes --> D[Execute]
    C -- No --> E[Stop or revise]
```

### 4.16 Phase 16: Logging and Monitoring

Track execution details, including:

- Prompt used
- Model response
- Tool calls
- Execution time
- Token usage
- Errors
- User feedback

This data supports debugging and optimization.

### 4.17 Phase 17: Evaluation

Measure quality using metrics such as:

- Accuracy
- Hallucination rate
- Response time
- Cost
- User satisfaction
- Task completion rate
- Tool success rate

### 4.18 Phase 18: Deployment

Potential deployment targets include:

- Web application
- Mobile app
- Slack
- Teams
- WhatsApp
- API
- Internal enterprise system

### 4.19 Phase 19: Continuous Improvement

Production agents should improve continuously by:

- Analysing logs
- Updating prompts
- Adding tools
- Expanding the knowledge base
- Fine-tuning workflows
- Incorporating user feedback

### 4.20 General Agent Architecture

```mermaid
flowchart TD
    A[User] --> B[User Interface]
    B --> C[Input Validation]
    C --> D[Safety Layer]
    D --> E[Planner / Router]
    E --> F[Memory]
    E --> G["Knowledge (RAG)"]
    E --> H["Tool Manager (APIs, DBs)"]
    F --> I[LLM / Reasoner]
    G --> I
    H --> I
    I --> J[Output Validation]
    J --> K[Final Response]
    K --> L[Logs & Monitoring]
```

### 4.21 Mapping the Lifecycle to Lyzr

Lyzr abstracts much of the preceding pipeline into reusable components. A typical Lyzr-based project involves:

1. Define the agent's role and objective.
2. Configure the LLM.
3. Add knowledge sources such as documents, databases, and APIs.
4. Register tools the agent can invoke.
5. Configure memory, if needed.
6. Set guardrails and validation rules.
7. Build the workflow, either single-agent or multi-agent.
8. Test with representative prompts.
9. Deploy the agent behind an API or user interface.
10. Monitor usage, logs, and performance, then iterate.

This process is broadly applicable to Lyzr, LangGraph, CrewAI, the OpenAI Agents SDK, and similar frameworks. The framework supplies building blocks; the engineering process defines the solution.

---

## 5. Architecture Interpretation and Security

The Python file must **not** be arbitrary executable Python. It is a declarative, Python-shaped agent specification that gives users a developer-oriented editing experience while preserving backend safety.

### 5.1 Configuration Contract

The following illustrative schema shows how the lifecycle is supplied to Lyzr in a single `agent.py` file. Field names may be adjusted to match the final Lyzr SDK or REST API contract, but the information must remain available.

```python
# Phase 1: Requirement analysis
AGENT_NAME = "Medical Report Assistant"
PURPOSE = "Analyse uploaded medical reports and answer patient questions."
USERS = ["Patients", "Clinical support staff"]

# Phases 2-3: Architecture, inputs, and outputs
AGENT_TYPE = "rag_tool_agent"  # simple_chat | rag_agent | tool_agent | multi_agent
INPUTS = ["text", "pdf"]
OUTPUTS = ["summary", "recommendation", "json"]

# Phases 4-6: Role, prompt, and model
ROLE = "You are a careful medical-report assistant."
GOAL = "Provide clear, evidence-based explanations of a report."
INSTRUCTIONS = """
Answer professionally. Never invent medicines or diagnoses.
If confidence is below 70%, recommend consulting a physician.
Always cite the supplied evidence.
"""
MODEL = {
    "provider": "openai",
    "name": "gpt-4o",
    "temperature": 0.2,
}

# Phases 7-9: Knowledge, memory, and tools
KNOWLEDGE_SOURCES = [
    {"type": "document_collection", "name": "medical-guidelines"},
    {
        "type": "connector",
        "provider": "google_drive",
        "connection": "clinical-drive",
        "mode": "indexed_sync",
        "source_ids": ["folder-id"],
    },
    {
        "type": "vector_database",
        "provider": "qdrant",
        "connection": "clinical-qdrant",
        "collection": "medical-guidelines",
    },
]
MEMORY = {"enabled": True, "types": ["short_term", "semantic"]}
TOOLS = [
    {"name": "document_retriever", "enabled": True},
    {
        "type": "connector_tool",
        "provider": "supabase",
        "connection": "clinical-data",
        "operation": "read_only_query",
        "allowed_tables": ["approved_patient_resources"],
    },
]

# Phases 10-11: Decision engine and workflow
DECISION_POLICY = {
    "use_knowledge_when_relevant": True,
    "ask_follow_up_when_information_is_missing": True,
    "allow_tool_calls": True,
}
WORKFLOW = [
    "input_validation",
    "safety_check",
    "planning",
    "retrieve_knowledge",
    "tool_calls",
    "reasoning",
    "generate_response",
    "output_validation",
]

# Phases 12-15: Guardrails, planning, agents, and approvals
GUARDRAILS = ["prompt_injection_protection", "pii_masking", "output_validation"]
PLANNING = {"enabled": True}
MULTI_AGENT = {"enabled": False, "agents": []}
HUMAN_APPROVAL = {"required_for": ["send_email", "make_payment"]}

# Phases 16-18: Operations and deployment
MONITORING = {"log_prompts": True, "log_tool_calls": True, "track_token_usage": True}
EVALUATION = {"metrics": ["accuracy", "response_time", "tool_success_rate"]}
DEPLOYMENT = {"target": "web_application"}
```

For the MVP, the user interface may initially expose a smaller set of editable fields, such as agent name, model, role, goal, instructions, tools, and memory. The underlying schema should retain the extension points above so later lifecycle phases can be added without changing the basic design.

### 5.2 Lifecycle-to-Configuration Mapping

| Lifecycle phase | `agent.py` configuration section |
| --- | --- |
| Requirement analysis | `PURPOSE`, `USERS` |
| Agent type | `AGENT_TYPE` |
| Inputs and outputs | `INPUTS`, `OUTPUTS` |
| Role and prompt engineering | `ROLE`, `GOAL`, `INSTRUCTIONS` |
| Model selection | `MODEL` |
| Knowledge sources | `KNOWLEDGE_SOURCES` |
| Memory | `MEMORY` |
| Tools | `TOOLS` |
| Decision engine and workflow | `DECISION_POLICY`, `WORKFLOW` |
| Guardrails | `GUARDRAILS` |
| Planning | `PLANNING` |
| Multi-agent collaboration | `MULTI_AGENT` |
| Human approval | `HUMAN_APPROVAL` |
| Logging and monitoring | `MONITORING` |
| Evaluation | `EVALUATION` |
| Deployment | `DEPLOYMENT` |

### 5.3 Backend Translation to Lyzr

```mermaid
flowchart TD
    A["Restricted agent.py configuration"] --> B[Parse only approved assignments and literal values]
    B --> C[Validate the configuration schema and supported Lyzr capabilities]
    C --> D[Map configuration fields to Lyzr SDK / REST API payloads]
    D --> E[Create or update the Lyzr agent]
    E --> F[Return build status and generated-agent details to HiDevs]
```

The exact mapping can differ by Lyzr API endpoint. Fields that Lyzr does not currently support should be rejected with a clear validation message or retained as HiDevs metadata; they must never be silently treated as agent behavior.

### 5.4 Configuration Constraints

Users edit configuration values only. The parser must accept only approved assignments and literal data structures, such as strings, numbers, booleans, lists, and dictionaries.

This restriction does **not** prevent connections to Supabase, Qdrant, Google Drive, APIs, document stores, or other approved external systems. It means a user declares a connection by name and selects an approved capability; the backend or Lyzr performs the actual integration.

```python
# Allowed: declarative references to administrator-configured connections
KNOWLEDGE_SOURCES = [
    {
        "type": "connector",
        "provider": "google_drive",
        "connection": "product-docs-drive",
        "mode": "indexed_sync",
        "source_ids": ["folder-id"],
    },
    {
        "type": "vector_database",
        "provider": "qdrant",
        "connection": "product-qdrant",
        "collection": "product-documents",
    },
]

TOOLS = [
    {
        "type": "connector_tool",
        "provider": "supabase",
        "connection": "product-data",
        "operation": "read_only_query",
        "allowed_tables": ["products", "faq"],
    },
]
```

The configuration must not contain connection secrets, raw access tokens, database passwords, or service-account keys. Instead, `connection` refers to a server-side connection registered and authorized by an administrator.

The parser must not permit:

- Imports
- Loops
- Functions
- Classes
- Expressions or calls
- Arbitrary execution

### 5.5 Connector and Credential Model

```mermaid
flowchart TD
    A["agent.py: declares provider, connection name, capability, and scope"] --> B["HiDevs backend: validates provider, schema, user permissions, and allowed operation"]
    B --> C[Secure connection registry: retrieves encrypted credentials server-side]
    C --> D["Lyzr / integration adapter: performs the approved read, retrieval, or action"]
```

This approach enables integrations without giving the browser or configuration file access to secrets. It also allows HiDevs to enforce least-privilege rules, such as read-only Supabase access, limited Google Drive folders, or a specific Qdrant collection.

### 5.6 Performance and Reliability Considerations

External integrations should be designed by source type:

| Source | Recommended pattern | Reason |
| --- | --- | --- |
| Google Drive, SharePoint, PDFs, and websites | Background ingestion, chunking, embedding, and scheduled/incremental sync | Avoids waiting for an external source on every chat request. |
| Qdrant or another vector database | Query at runtime after content has been indexed | Provides fast, relevant retrieval for RAG. |
| Supabase or another transactional database | Read-only, parameterized runtime queries for fresh structured data | Keeps data current while limiting security and query risk. |
| Slow or rate-limited APIs | Async jobs, caching, timeouts, and retry policies | Prevents one dependency from blocking the agent response. |

For build performance, the agent can be created immediately while ingestion and indexing run as separate background jobs. HiDevs should surface statuses such as **Agent created**, **Knowledge syncing**, **Ready**, and **Sync failed** rather than treating agent creation and large-document ingestion as one blocking operation.

The backend extracts permitted variables, validates their shapes and values, resolves approved connection references, and converts the configuration into the request payload expected by Lyzr.

---

### 5.7 Node.js AST Parsing Engine
The Node.js backend uses a safe AST inspection pipeline (e.g., python-ast or isolated `python -m ast` subprocess parser). 
Only `Assign` nodes targeting `Constant`, `Dict`, `List`, `NameConstant` are converted into the JSON build object. 
Any `Import`, `Call`, `FunctionDef`, or `Exec` node throws an immediate `422 Unprocessable Entity` validation error with exact line numbers.

### 5.8 Exact MVP Payload Translation Schema
| `agent.py` DSL Variable | Lyzr REST/SDK Payload Parameter | MVP Status |
| --- | --- | --- |
| `AGENT_NAME` | `name` | Active |
| `ROLE` + `GOAL` + `INSTRUCTIONS` | `system_persona` | Active |
| `MODEL` | `llm_config` (`provider`, `model`, `temperature`) | Active |
| `TOOLS` | `tools` | Active |
| `MEMORY` | `memory` | Active |
| `WORKFLOW`, `PLANNING`, `GUARDRAILS` | Stored in HiDevs Metadata | Reserved for Extension |

### 6.4 Developer Experience & Validation Feedback
- Monaco Editor (`@monaco-editor/react`) is configured with Python syntax rules.
- Real-time debounced AST syntax validation surfaces line-specific markers (`monaco.editor.setModelMarkers`) directly in the editor panel before submission.
- A `MOCK_LYZR=true` environment flag allows local full-stack development without active Lyzr API credentials.


## 6. Recommended System Architecture

```mermaid
flowchart TD
    A[Developer] --> B[HiDevs Website]
    B --> C[Agent Builder UI]
    C --> D[Python Configuration Editor]
    D --> E[Generate]
    E --> F[Express Backend]
    F --> G[Configuration Parser and Validator]
    G --> H[Lyzr SDK / REST API]
    H --> I[Agent Creation]
    I --> J[Build Result]
    J --> K[Frontend Display]
```

### 6.1 Frontend Responsibilities

- Provide the Agent Builder interface in Next.js.
- Present the single MVP template.
- Provide a VS Code-style Python configuration editor.
- Validate configuration input before submission where possible.
- Trigger generation.
- Present build status, errors, generated-agent details, and an agent preview.

### 6.2 Backend Responsibilities

- Receive submitted configuration from the frontend.
- Parse the restricted Python-like configuration safely.
- Validate required fields and supported values.
- Translate configuration into Lyzr's expected payload.
- Call the Lyzr SDK or REST API.
- Return build status, errors, and resulting agent information to the frontend.

### 6.3 Lyzr Responsibilities

- Create and manage the actual agent.
- Provide agent-platform capabilities and lifecycle management.
- Support future integrations for knowledge bases, tools, guardrails, memory, and deployment.

---

## 7. User Workflow

```mermaid
flowchart TD
    A[Open Builder] --> B[Choose Template]
    B --> C["Edit agent.py"]
    C --> D[Validation]
    D --> E[Generate]
    E --> F[Backend Parser]
    F --> G[Lyzr API]
    G --> H[Agent Built]
    H --> I[Display Result]
```

For the MVP, **Choose Template** presents the one available template; the step remains in the flow so future templates can be introduced without redesigning the experience.

---

## 8. Deliverables Before Implementation

- Requirement summary
- Technology stack
- Functional requirements
- User stories
- User flow
- System architecture
- Frontend architecture
- Backend architecture
- Lyzr integration design
- Configuration schema
- Folder structure
- Deployment plan
- Future enhancements

---

## 9. Prototype Review

The supplied HTML prototype represents a gamified learning platform containing:

- Campaigns
- Levels
- XP
- Mentor
- Missions
- Progress tracking

### 9.1 Concepts to Retain

- Light / Day Mode aesthetic (clean, crisp white/gray surfaces, modern Google typography like Inter/Outfit, subtle shadows, and vibrant primary accents)
- VS Code-style editor (for power developers, synchronized with visual form controls)
- Three-panel layout (Navigation / Visual Builder, Code Editor, Preview & Build Status)

### 9.2 Concepts to Remove

- XP
- Levels
- Campaigns
- Rewards
- Timers
- Gamification
- Dark mode theme (converted exclusively to Light / Day mode)

### 9.3 Project-Specific Replacements

- Configuration validation
- Build status
- Agent preview
- Generate action

### 9.4 "Lazy User" Design Philosophy (Zero-Keystroke UI/UX)

The user interface is optimized for maximum low-friction usability ("lazy user design"):

- **Click-First Visual Builder:** Minimize required typing and keyboard strokes. Users configure agents using dropdown menus, radio choice cards, toggle switches, and multi-select checkboxes.
  - **LLM Provider & Model:** Dropdown selectors for OpenAI, Claude, Gemini, DeepSeek.
  - **Agent Type:** Interactive Radio Cards (Simple Chat, RAG Agent, Tool Agent, Multi-Agent).
  - **Tools & Knowledge:** Checkbox selection grids for pre-built tools (Calculator, Web Search, Supabase Reader, Document Retriever) and knowledge connectors.
  - **Memory & Guardrails:** Toggle switches for Short-term / Long-term memory and Prompt Injection / PII masking guardrails.
- **One-Click Role & Instruction Presets:** Quick-select preset chips (e.g., "Medical Assistant", "Customer Support", "Data Analyst", "Code Reviewer") that auto-fill roles, goals, and safe instructions in one click.
- **Bi-Directional Visual $\leftrightarrow$ Code Synchronization:** Interacting with visual form controls dynamically updates and generates the `agent.py` script in the Monaco Editor in real-time. "Lazy users" can build 100% of an agent using clicks alone, while power users retain the freedom to edit the Python DSL directly.

---

## 10. Lyzr Integration Understanding

Lyzr supports:

- Agent Studio
- Python ADK
- REST APIs

HiDevs will primarily use the SDK/API approach.

Typical agent fields include:

- Name
- Provider and model
- Role
- Goal
- Instructions

Knowledge bases, tools, guardrails, and deployment are available as future extensions.

---

## 11. Overall Vision and Responsibilities

This project is a developer platform that integrates an existing AI platform. It is not an AI engineering project that reimplements orchestration.

### HiDevs Responsibilities

- Build a polished developer UI.
- Validate the Python-like configuration.
- Translate configuration into Lyzr requests.
- Display build progress and generated-agent details.

### Lyzr Responsibilities

- Create and manage the actual agent.
- Provide the core agent-platform capabilities.

### Guiding Principle

> **HiDevs is the primary developer interface; Lyzr is the agent backend.**

---

## 12. HiDevs Web Design System & Native `/agent-builder` Integration

To ensure the Agent Builder seamlessly integrates into `app.hidevs.xyz` alongside `/dashboard`, `/competitions`, `/leetprompt`, and `/agents-library`, the component architecture strictly adopts the **HiDevs Native Design System**.

### 12.1 Brand Color Palette & Tokens

| Token Name | Class / Hex Value | Visual Usage |
| --- | --- | --- |
| **Brand Primary** | `text-brand-primary` / `#6366f1` (Indigo/Violet) | Active tab borders, primary text highlights, button gradients |
| **Brand Dark** | `from-brand-dark` / `#4338ca` (Deep Indigo) | Primary button gradient endpoint, dark accents |
| **Brand Lighter** | `bg-brand-lighter` / `#eef2ff` (Soft Tint) | Active hover backgrounds, glowing backdrop blurs |
| **Brand Border Light** | `border-brandBorder-light` / `#e0e7ff` | Light container borders and subtle dividers |
| **Page Background** | `bg-gradient-to-b from-[#f8fafc] via-white to-slate-100` | Full-height page background gradient |
| **Top Announcement Banner** | `bg-gradient-to-r from-violet-50 via-white to-amber-50/80` | Header notification bar |
| **Surface Card Background** | `bg-white/95 border border-slate-200/80` | Main container and card backgrounds |
| **Card Shadow** | `shadow-[0_8px_24px_-18px_rgba(15,23,42,0.12)]` | Soft elevation for panels and modal overlays |

### 12.2 Typography & Font Hierarchy

- **Font Family:** `Outfit`, `Open Sans`, `Inter` (`font-sans antialiased`).
- **Monospace Code Font:** `ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`.
- **Page Heading (`h1`):** `text-[24px] sm:text-[30px] font-bold leading-[1.1] tracking-tight text-slate-800`.
- **Kicker / Overline Text:** `text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-primary/70`.
- **Subheadings & Meta:** `text-[13px] sm:text-[14px] font-medium text-slate-500`.
- **Stat Metric Labels:** `text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-400`.
- **Stat Metric Numbers:** `text-[15px] sm:text-[17px] font-black tabular-nums leading-none`.

### 12.3 Component Styling & UI Primitives

#### 1. Header Banner & Metrics Bar
- Header greeting: `"Hey Builder, build your custom Lyzr Agent"`
- Top right stat metrics bar:
  - `Active Agents: #—` (Violet highlight: `text-brand-primary`)
  - `Templates: 1` (Amber highlight: `text-amber-600`)
  - `Lyzr API: Connected` (Sky highlight: `text-sky-600`)
  - `Build Status: Idle` (Rose highlight: `text-rose-600`)

#### 2. Navigation Tabs
- Sub-navigation tabs aligned with `/dashboard` pattern:
  - **Learn** | **Build** (Active tab with `border-b-2 border-brand-primary font-bold text-brand-primary`) | **Evaluate**

#### 3. Visual Builder Controls ("Lazy User" Low-Friction Elements)
- **Radio Choice Cards (Agent Type Selection):**
  `rounded-xl border border-slate-200 bg-white p-3.5 hover:border-brand-primary/80 hover:shadow-sm cursor-pointer transition-all active:scale-[0.99]`
- **Preset Chips (Role & Prompt Quick Starters):**
  `rounded-full bg-slate-100 hover:bg-brand-lighter px-3 py-1 text-xs font-semibold text-slate-700 hover:text-brand-primary border border-slate-200/60 transition-all cursor-pointer`
- **Form Select & Input Fields:**
  `rounded-lg border border-slate-200/80 bg-white px-3 py-2 text-sm text-slate-800 focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20 outline-none`
- **Toggle Switches (Memory & Guardrails):**
  `relative inline-flex h-6 w-11 items-center rounded-full bg-slate-200 peer-checked:bg-brand-primary transition-colors cursor-pointer`

#### 4. Action Buttons & Status Indicators
- **Primary "Generate Agent" Button:**
  `rounded-xl bg-gradient-to-r from-brand-primary to-brand-dark px-5 py-2.5 text-sm font-bold text-white shadow-md hover:shadow-lg hover:opacity-95 active:scale-[0.98] transition-all`
- **Secondary Actions ("Reset", "Download Code"):**
  `rounded-xl bg-slate-100 hover:bg-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition-all`
- **Loading & Dave Agent Indicator:**
  Reuses the signature Dave pulsing avatar ring (`border-2 border-brand-lighter`, gradient text `from-brand-dark to-brand-primary bg-clip-text text-transparent`) for live agent build feedback.

---
