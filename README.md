# HiDevs Agent Builder

A web-based developer experience for configuring, generating, and deploying AI agents on the **Lyzr** platform. HiDevs is the primary developer interface — it does **not** implement agent orchestration itself. Lyzr remains the underlying agent platform.

![Tech Stack](https://img.shields.io/badge/Frontend-Next.js%2016-000000?logo=next.js&logoColor=white)
![Backend](https://img.shields.io/badge/Backend-Express.js-339933?logo=express&logoColor=white)
![Agent Platform](https://img.shields.io/badge/Agent%20Platform-Lyzr-7c3aed)
![Language](https://img.shields.io/badge/Language-TypeScript%20%2F%20JavaScript-3178C6?logo=typescript&logoColor=white)

---

## Features

- **13-Step Agent Wizard** — Guided, concept-by-concept builder covering the full agent lifecycle:
  Requirements → Provider & Model → Persona → Model Parameters → Knowledge Base (RAG) → Memory → Tools → Contexts → Guardrails (RAI) → Structured Output → File & Image Output → Streaming → Evaluation.
- **VS Code-Style IDE** — Activity bar, sidebar explorer, multi-tab editor, split panels, integrated terminal, command palette, and status bar.
- **Python `agent.py` DSL Editor** — Monaco editor with Python syntax highlighting and real-time, line-accurate AST validation.
- **Safe AST Validation** — The backend inspects the submitted Python specification and rejects prohibited constructs (`eval`, `exec`, `__import__` at module level) with `422` errors.
- **One-Click Generate** — Validates, translates, and proxies the configuration to the Lyzr Cloud API to create a live agent.
- **Lyzr Translation Proxy** — Converts the `agent.py` DSL into the Lyzr `/v3/agents/` REST payload (provider, model, temperature, memory, RAI policy, structured output, evaluation flags, and more).
- **Sandbox Chat** — Test your built agent with chat and file uploads (PDF, TXT, CSV, JSON text extraction via `pdf-parse`).
- **Agent Registry** — Persisted agent history with quick reload (localStorage).
- **Deploy Agent** — Generates production-ready REST endpoint configs, API keys, and cURL / JS SDK snippets.
- **API Key Manager** — Store and inject provider API keys (Lyzr, OpenAI, Anthropic, Gemini) into generated agent code.
- **Mock / Simulation Mode** — Full-stack development without Lyzr credentials (`MOCK_LYZR=true`).
- **Light & Dark Themes** — Theme-aware IDE.

## Architecture

```mermaid
flowchart TD
    A[Developer] --> B[Next.js Frontend]
    B --> C[VS Code-style IDE + 13-Step Wizard]
    C --> D["agent.py (Python DSL)"]
    D --> E[Monaco Editor + AST Validation]
    E --> F[Express Backend]
    F --> G[Python DSL Validator]
    G --> H[Lyzr Payload Translator]
    H --> I[Lyzr Cloud REST API]
    I --> J[Agent Created / Deployed]
    J --> K[Sandbox Chat & Registry]
```

**Guiding principle:** *HiDevs is the primary developer interface; Lyzr is the agent backend.*

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS v4 |
| Editor | Monaco Editor (`@monaco-editor/react`), framer-motion, lucide-react |
| Backend | Node.js, Express.js, Helmet, CORS, express-rate-limit |
| File Handling | Multer (uploads), pdf-parse (PDF text extraction) |
| Agent Platform | Lyzr Cloud (REST `/v3/` API) |

## Project Structure

```
.
├── backend/                    # Express backend
│   ├── src/
│   │   ├── index.js            # Server entry (security headers, rate limiting, CORS)
│   │   ├── routes/api.js       # /api endpoints (validate-dsl, generate-agent, deploy-agent, chat)
│   │   └── utils/
│   │       ├── astValidator.js     # Safe Python DSL validator
│   │       └── lyzrTranslator.js   # DSL → Lyzr REST payload translator
│   ├── package.json
│   └── .env                    # Environment configuration (see below)
│
├── frontend/                   # Next.js application
│   └── src/
│       ├── app/                # Next.js pages & layout
│       ├── components/
│       │   ├── ide/            # IDE shell (title bar, activity bar, explorer, panels, debug)
│       │   └── wizard/         # 13-step wizard UI + per-step components
│       ├── lib/wizard/         # Step configs, project store, compiler (agent.py generator)
│       ├── utils/apiClient.ts  # Backend API client
│       └── hooks/              # Shared hooks (IDE layout, theme)
│
├── step_templates/             # Standalone Python templates for all 13 wizard steps
├── lyzr-adk-documentation.md   # Lyzr ADK reference
├── Summary.md / Summary_New.md # Design docs & knowledge base
└── .gitignore
```

## Getting Started

### Prerequisites

- Node.js 18+ (backend) and Node.js 20+ (frontend)
- npm
- Optional: a Lyzr Studio API key (for real agent creation)

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env    # or create .env manually (see Environment Variables)
npm run dev             # starts on http://localhost:5000
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev             # starts on http://localhost:3000
```

Open [http://localhost:3000](http://localhost:3000) and start building.

> By default the frontend talks to `http://localhost:5000`. Override with `NEXT_PUBLIC_BACKEND_URL`.

## Environment Variables

| Variable | Description | Required |
| --- | --- | --- |
| `PORT` | Backend port (default `5000`) | No |
| `MOCK_LYZR` | Set to `false` to disable simulation mode | No |
| `LYZR_API_KEY` | Lyzr Studio API key for real agent creation | No* |
| `OPENAI_API_KEY` | OpenAI provider key (injected into generated code) | No |
| `GEMINI_API_KEY` | Gemini provider key (injected into generated code) | No |

\* Without a Lyzr API key the backend runs in **simulation mode**, returning mock agent IDs and payloads so the full UI flow works locally.

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/` | Server status |
| `GET` | `/api/health` | Health check + Lyzr/mock-mode status |
| `POST` | `/api/validate-dsl` | AST-validates the Python DSL; returns extracted agent metadata |
| `POST` | `/api/generate-agent` | Validates, translates, and creates the agent on Lyzr (or simulates) |
| `POST` | `/api/deploy-agent` | Verifies agent on Lyzr and returns production endpoint + API key + snippets |
| `POST` | `/api/chat` | Chat with the built agent; accepts multipart file uploads (PDF/TXT/CSV/JSON) |

## Usage Workflow

1. **Create a project** — name it and open the 13-step wizard (or jump straight into the `agent.py` editor).
2. **Configure the agent** — walk through the wizard steps; each step shows a concept breakdown and generates editable Python for that section.
3. **Review the code** — the compiler assembles `agent.py`; Monaco surfaces validation errors in real time (line squiggles + terminal log).
4. **Generate** — click **Generate Agent**; the backend AST-validates, translates to the Lyzr payload, and posts it to Lyzr Cloud (or simulation).
5. **Test** — chat with the agent in the sandbox panel, upload documents for analysis.
6. **Evaluate & Deploy** — run evaluation features and deploy a production REST endpoint with generated API key and cURL/JS snippets.

## Security

- Helmet security headers and rate limiting (100 req/min per IP) on all backend routes.
- The Python DSL is **declarative only** — module-level `eval`, `exec`, and `__import__` are rejected before translation.
- Uploaded files are cleaned up after processing.
- Never commit `.env` files or real API keys.

## Roadmap (MVP Extensions)

Phase 2 extensions already reserved in the configuration schema: workflows, planning modules, multi-agent collaboration, human approval flows, advanced guardrails, evaluation benchmarks, and deployment targets.

## License

Private / internal project.
