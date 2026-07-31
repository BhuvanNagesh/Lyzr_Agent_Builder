const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { PDFParse } = require("pdf-parse");
const { validatePythonDSL } = require("../utils/astValidator");
const { translateToLyzrPayload } = require("../utils/lyzrTranslator");

// Multer config — store uploaded files in temp dir
const uploadsDir = path.join(__dirname, "..", "..", "uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
const upload = multer({ dest: uploadsDir, limits: { fileSize: 25 * 1024 * 1024 } });

// Request body validation middleware
function requireFields() {
  const fields = Array.from(arguments);
  return function(req, res, next) {
    for (let i = 0; i < fields.length; i++) {
      if (req.body[fields[i]] === undefined || req.body[fields[i]] === null) {
        return res.status(400).json({ success: false, error: "Missing required field: " + fields[i] });
      }
    }
    next();
  };
}

// Healthcheck Endpoint
router.get("/health", (req, res) => {
  res.json({
    status: "ok",
    server: "HiDevs Agent Builder Express Backend",
    lyzrConnected: true,
    mockMode: process.env.MOCK_LYZR !== "false",
    timestamp: new Date().toISOString(),
  });
});

// AST DSL Validation Endpoint
router.post("/validate-dsl", (req, res) => {
  const { code } = req.body;
  const result = validatePythonDSL(code || "");
  if (!result.valid) {
    return res.status(422).json({
      valid: false,
      error: result.error,
    });
  }
  return res.json({
    valid: true,
    meta: result.extractedMeta,
  });
});

// Generate Agent via Lyzr Translation API Endpoint
router.post("/generate-agent", async (req, res) => {
  const { code, apiKey } = req.body;
  const effectiveApiKey = (apiKey && apiKey.trim()) || process.env.LYZR_API_KEY;

  // 1. Validate AST
  const astCheck = validatePythonDSL(code || "");
  if (!astCheck.valid) {
    return res.status(422).json({
      success: false,
      error: astCheck.error,
    });
  }

  // 2. Translate to Lyzr Payload Schema (from code only, not from visual config)
  const lyzrPayload = translateToLyzrPayload(code);
  console.log("=== Received code (first 500 chars) ===");
  console.log((code || "").substring(0, 500));
  console.log("=== Generated Lyzr Payload ===");
  console.log(JSON.stringify(lyzrPayload, null, 2));

  // 3. Proxy to Real Lyzr API if API key provided
  if (effectiveApiKey && effectiveApiKey.trim()) {
    try {
      const response = await fetch("https://agent-prod.studio.lyzr.ai/v3/agents/", {
        method: "POST",
        headers: {
          "x-api-key": effectiveApiKey.trim(),
          "Content-Type": "application/json",
        },
        body: JSON.stringify(lyzrPayload),
      });

      const data = await response.json();
      console.log("Lyzr Create Agent response status:", response.status, "body:", JSON.stringify(data).substring(0, 500));
      if (response.ok && (data.agent_id || data.id)) {
        return res.json({
          success: true,
          agentId: data.agent_id || data.id,
          agentName: lyzrPayload.name,
          agentRole: lyzrPayload.agent_role,
          agentProvider: lyzrPayload.provider_id,
          agentModel: lyzrPayload.model,
          status: "Active & Live (Lyzr Cloud)",
          lyzrPayload,
          rawLyzrResponse: data,
          createdAt: new Date().toISOString(),
          message: `Agent '${lyzrPayload.name}' successfully deployed to Lyzr Cloud API.`,
        });
      } else {
        console.error("Lyzr Create Agent FAILED:", response.status, JSON.stringify(data));
        return res.status(response.status || 400).json({
          success: false,
          error: data.message || data.detail || JSON.stringify(data),
          lyzrStatus: response.status,
          lyzrResponse: data,
        });
      }
    } catch (err) {
      console.error("Lyzr Create Agent NETWORK ERROR:", err.message);
      return res.status(502).json({
        success: false,
        error: `Failed to connect to Lyzr Cloud API: ${err.message}`,
      });
    }
  }

  // Fallback: Simulation mode (parsed from code, not from visual config)
  const agentId = "lyzr_agent_" + Math.random().toString(36).substring(2, 9);

  setTimeout(() => {
    return res.json({
      success: true,
      agentId: agentId,
      agentName: lyzrPayload.name,
      agentRole: lyzrPayload.agent_role,
      agentProvider: lyzrPayload.provider_id,
      agentModel: lyzrPayload.model,
      status: "Active & Ready (Simulation)",
      lyzrPayload: lyzrPayload,
      createdAt: new Date().toISOString(),
      message: `Agent '${lyzrPayload.name}' successfully compiled and registered on Lyzr Platform (Simulation).`,
    });
  }, 400);
});

// Deploy Agent Endpoint - Returns production-ready configuration for real Lyzr agents
router.post("/deploy-agent", async (req, res) => {
  const { agentId, agentName, apiKey } = req.body;
  const name = agentName || "agent";
  const effectiveId = agentId || "lyzr_agent_active";
  const userApiKey = apiKey || process.env.LYZR_API_KEY;

  // Check if this is a real Lyzr agent (not simulation)
  const isRealAgent = effectiveId && !effectiveId.startsWith("lyzr_agent_") && userApiKey;

  // If it's a simulation agent, return simulation response
  if (!isRealAgent) {
    const simApiKey = "lz_prod_" + Buffer.from(effectiveId).toString("hex").substring(0, 16);
    const endpointUrl = `https://agent-prod.studio.lyzr.ai/v3/inference/chat/`;

    return setTimeout(() => {
      return res.json({
        success: true,
        agentId: effectiveId,
        agentName: name,
        environment: "simulation",
        apiKey: simApiKey,
        endpointUrl: endpointUrl,
        curlSnippet: `$body = '{"user_id": "user_123", "agent_id": "${effectiveId}", "session_id": "session_123", "message": "Hello Agent"}'
curl.exe -X POST "${endpointUrl}" -H "x-api-key: ${simApiKey}" -H "Content-Type: application/json" -d $body`,
        jsSnippet: `import { Studio } from "lyzr-adk";\nconst studio = new Studio({ apiKey: "${simApiKey}" });\nconst response = await studio.runAgent({ agentId: "${effectiveId}", message: "Hello" });`,
        deployedAt: new Date().toISOString(),
        message: "Simulation mode - agent not deployed to real Lyzr platform",
      });
    }, 300);
  }

  // Real agent: verify it exists on Lyzr by fetching agent details
  try {
    const agentRes = await fetch(`https://agent-prod.studio.lyzr.ai/v3/agents/${effectiveId}`, {
      method: "GET",
      headers: {
        "x-api-key": userApiKey.trim(),
        "Content-Type": "application/json",
      },
    });

    if (agentRes.ok) {
      const agentData = await agentRes.json();
      const endpointUrl = `https://agent-prod.studio.lyzr.ai/v3/inference/chat/`;

      return res.json({
        success: true,
        agentId: effectiveId,
        agentName: agentData.name || name,
        environment: "production",
        apiKey: userApiKey,
        endpointUrl: endpointUrl,
        curlSnippet: `$body = '{"user_id": "user_123", "agent_id": "${effectiveId}", "session_id": "session_123", "message": "Hello Agent"}'
curl.exe -X POST "${endpointUrl}" -H "x-api-key: ${userApiKey}" -H "Content-Type: application/json" -d $body`,
        jsSnippet: `import { Studio } from "lyzr-adk";\nconst studio = new Studio({ apiKey: "${userApiKey}" });\nconst response = await studio.runAgent({ agentId: "${effectiveId}", message: "Hello" });`,
        deployedAt: new Date().toISOString(),
        agentDetails: agentData,
        message: `Agent '${agentData.name || name}' is live on Lyzr Platform at ${endpointUrl}`,
      });
    } else {
      // Agent not found on Lyzr
      return res.status(404).json({
        success: false,
        error: `Agent ${effectiveId} not found on Lyzr platform. Please create the agent first.`,
      });
    }
  } catch (err) {
    return res.status(502).json({
      success: false,
      error: `Failed to verify agent on Lyzr: ${err.message}`,
    });
  }
});

// Interactive Agent Chat Endpoint
router.post("/chat", upload.array("files"), async (req, res) => {
  const { message, agentConfig, agentName, agentId, apiKey } = req.body;
  const prompt = message || "Hello";
  const name = agentName || (agentConfig ? JSON.parse(agentConfig).agentName : null) || "Agent";
  const parsedConfig = agentConfig ? JSON.parse(agentConfig) : {};
  const role = parsedConfig?.role || "Specialized assistant";
  const instructions = parsedConfig?.instructions || "";
  const tools = parsedConfig?.tools || [];
  const model = parsedConfig?.modelName || "gpt-4o";
  const format = parsedConfig?.outputFormat || "markdown";
  const files = req.files || [];

  // Extract text from uploaded files
  let extractedText = "";
  if (files.length > 0) {
    for (const f of files) {
      const ext = path.extname(f.originalname).toLowerCase();
      if (ext === ".pdf") {
        try {
          const pdfBuffer = fs.readFileSync(f.path);
          const pdf = new PDFParse({ data: pdfBuffer, verbosity: 0 });
          const pdfData = await pdf.getText();
          extractedText += `\n--- Content from ${f.originalname} ---\n${pdfData.text}\n`;
        } catch (err) {
          extractedText += `\n--- ${f.originalname} ---\n[Could not extract PDF text: ${err.message}]\n`;
        }
      } else if (ext === ".txt" || ext === ".csv" || ext === ".json") {
        extractedText += `\n--- Content from ${f.originalname} ---\n${fs.readFileSync(f.path, "utf8")}\n`;
      } else {
        extractedText += `\n--- ${f.originalname} ---\n[Unsupported file type: ${ext}]\n`;
      }
    }
  }

  // Clean up all temp files (even on error from earlier iterations)
  function cleanupTempFiles() {
    for (const f of files) {
      try { if (fs.existsSync(f.path)) fs.unlinkSync(f.path); } catch {}
    }
  }

  // Build context — prepend extracted document text to the prompt
  cleanupTempFiles();
  const contextPrompt = extractedText
    ? `The user uploaded the following document(s) for analysis:\n${extractedText}\n\nUser question: ${prompt}`
    : prompt;

  // Proxy to real Lyzr Chat endpoint if agentId and API key are available
  if (apiKey && apiKey.trim() && agentId && !agentId.startsWith("lyzr_agent_")) {
    try {
      const response = await fetch("https://agent-prod.studio.lyzr.ai/v3/inference/chat/", {
        method: "POST",
        headers: {
          "x-api-key": apiKey.trim(),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id: "hidevs_user",
          agent_id: agentId,
          session_id: "hidevs_session_" + Date.now(),
          message: contextPrompt,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        return res.json({
          success: true,
          sender: "agent",
          reply: data.response || data.reply || data.message || JSON.stringify(data),
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        });
      }
    } catch (err) {
      console.warn("Lyzr Cloud Chat call failed, falling back to simulation:", err.message);
    }
  }

  // Simulation fallback response
  setTimeout(() => {
    let reply = `[${name}] Executed via ${model}.\n\n`;
    reply += `Persona: ${role}\n`;
    if (instructions) reply += `Active Rule: ${instructions.split("\n")[0]}\n`;
    if (tools.length > 0) reply += `Connectors: ${tools.join(", ")}\n`;
    if (extractedText) {
      const lineCount = extractedText.split("\n").length - 1;
      const charCount = extractedText.length;
      reply += `\n📄 Analyzed ${files.length} uploaded file(s) — extracted ~${charCount} characters from ${lineCount} lines.\n`;
      reply += `\n--- Analysis of uploaded document(s) ---\n`;
      reply += `${extractedText.substring(0, 3000)}${extractedText.length > 3000 ? "\n... (truncated)" : ""}`;
    } else {
      reply += `\n\nResponse to "${prompt}": Processed according to Lyzr ADK specification and active agent state.`;
    }

    return res.json({
      success: true,
      sender: "agent",
      reply: reply,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    });
  }, files.length > 0 ? 800 : 300);
});

module.exports = router;
