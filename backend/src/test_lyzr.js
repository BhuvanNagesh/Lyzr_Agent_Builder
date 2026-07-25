async function testAgentRoutes() {
  const apiKey = "sk-default-TzQnJPSJ2nasjbKV5I1S1XOlZSXeTqvY";
  const agentId = "6a64d7d9f57b05ba4c64fd09";

  const routes = [
    { method: "POST", url: `https://agent-prod.studio.lyzr.ai/v3/agents/${agentId}/execute` },
    { method: "POST", url: `https://agent-prod.studio.lyzr.ai/v3/agents/${agentId}/execute/` },
    { method: "POST", url: `https://agent-prod.studio.lyzr.ai/v3/agents/${agentId}/query` },
    { method: "POST", url: `https://agent-prod.studio.lyzr.ai/v3/agents/${agentId}/query/` },
    { method: "POST", url: `https://agent-prod.studio.lyzr.ai/v3/agents/${agentId}/predict` },
    { method: "POST", url: `https://agent-prod.studio.lyzr.ai/v3/agents/${agentId}/predict/` },
    { method: "GET", url: `https://agent-prod.studio.lyzr.ai/v3/agents/${agentId}` },
    { method: "GET", url: `https://agent-prod.studio.lyzr.ai/v3/agents/${agentId}/` },
  ];

  const payload = {
    agent_id: agentId,
    user_id: "user_123",
    session_id: "session_123",
    message: "Hello"
  };

  for (const r of routes) {
    try {
      const res = await fetch(r.url, {
        method: r.method,
        headers: { "x-api-key": apiKey, "Content-Type": "application/json" },
        body: r.method === "POST" ? JSON.stringify(payload) : undefined
      });
      console.log(r.method, r.url, "=> Status:", res.status, res.statusText);
      const text = await res.text();
      console.log("   Body:", text.slice(0, 300));
    } catch (e) {
      console.log(r.method, r.url, "=> Error:", e.message);
    }
  }
}

testAgentRoutes();

