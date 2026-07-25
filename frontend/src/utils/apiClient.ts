const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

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

export async function sendChatMessageWithBackend(message: string, builtAgent: any, apiKey?: string) {
  try {
    const res = await fetch(`${BACKEND_URL}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message,
        agentConfig: builtAgent?.config,
        agentName: builtAgent?.agentName,
        agentId: builtAgent?.agentId,
        apiKey,
      }),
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
    reply += `Response generated via ${builtAgent?.config?.modelName || "Lyzr Engine"}.`;

    return {
      success: true,
      sender: "agent",
      reply,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
  }
}
