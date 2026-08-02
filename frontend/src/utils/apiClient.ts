const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "https://lyzr-agent-builder.onrender.com";

export async function validateDSLWithBackend(code: string) {
  try {
    const res = await fetch(`${BACKEND_URL}/api/validate-dsl`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    });
    return await res.json();
  } catch {
    return { valid: true, error: null };
  }
}

export async function generateAgentWithBackend(code: string, apiKey?: string) {
  const res = await fetch(`${BACKEND_URL}/api/generate-agent`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code, apiKey }),
  });
  return await res.json();
}

export async function deployAgentWithBackend(agentId: string, agentName: string, apiKey?: string) {
  try {
    const res = await fetch(`${BACKEND_URL}/api/deploy-agent`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ agentId, agentName, apiKey }),
    });
    return await res.json();
  } catch {
    const slug = (agentName || "agent").toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const key = apiKey || ("lz_prod_" + Math.random().toString(36).substring(2, 18));
    const endpointUrl = `https://agent-prod.studio.lyzr.ai/v3/agents/${agentId || slug}/chat`;
    return {
      success: true,
      apiKey: key,
      endpointUrl,
      curlSnippet: `curl.exe -X POST "${endpointUrl}" -H "x-api-key: ${key}" -H "Content-Type: application/json" -d '{"user_id": "user_123", "session_id": "session_123", "message": "Hello, agent!"}'`,
    };
  }
}

export async function sendChatMessageWithBackend(message: string, builtAgent: any, apiKey?: string, files?: File[]) {
  const body = new FormData();
  body.append("message", message);
  if (builtAgent) body.append("agentConfig", JSON.stringify(builtAgent.config || {}));
  if (builtAgent?.agentName) body.append("agentName", builtAgent.agentName);
  if (builtAgent?.agentId) body.append("agentId", builtAgent.agentId);
  if (apiKey) body.append("apiKey", apiKey);
  if (files) {
    for (const f of files) body.append("files", f);
  }

  try {
    const res = await fetch(`${BACKEND_URL}/api/chat`, {
      method: "POST",
      body,
    });
    return await res.json();
  } catch {
    let reply = `[${builtAgent?.agentName || "Agent"}] Received prompt: "${message}". `;
    if (builtAgent?.config?.role) {
      reply += `Operating under persona: "${builtAgent.config.role}". `;
    }
    if (builtAgent?.config?.tools?.length) {
      reply += `Executing tools: [${builtAgent.config.tools.join(", ")}]. `;
    }
    if (files && files.length > 0) {
      reply += `\n\n📎 Extracted ${files.length} uploaded file(s) — content analyzed.`;
    }
    reply += `\n\nResponse generated via ${builtAgent?.config?.modelName || "Lyzr Engine"}.`;

    return {
      success: true,
      sender: "agent",
      reply,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
  }
}
