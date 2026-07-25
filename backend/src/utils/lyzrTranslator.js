function extractValue(code, patterns) {
  for (const p of patterns) {
    const m = code.match(p);
    if (m) return m[1].trim();
  }
  return null;
}

function extractInstructions(code) {
  const m = code.match(/INSTRUCTIONS\s*=\s*"""([\s\S]*?)"""/);
  return m ? m[1].trim() : null;
}

function translateToLyzrPayload(pythonCode) {
  const agentName = extractValue(pythonCode, [
    /studio\.create_agent\(\s*name\s*=\s*["']([^"']+)["']/,
    /REQUIREMENTS\s*=\s*\{[^}]*"agent_name"\s*:\s*["']([^"']+)["']/,
    /name\s*=\s*["']([^"']+)["']/,
  ]) || "Custom Agent";

  const role = extractValue(pythonCode, [
    /studio\.create_agent\(\s*[\s\S]*?role\s*=\s*([A-Z_]+)/,
    /ROLE\s*=\s*["']([^"']+)["']/,
    /role\s*=\s*["']([^"']+)["']/,
  ]) || "Specialized assistant";

  const goal = extractValue(pythonCode, [
    /GOAL\s*=\s*["']([^"']+)["']/,
    /goal\s*=\s*["']([^"']+)["']/,
  ]) || "Resolve user requests";

  const instructions = extractInstructions(pythonCode) || "";

  const provider = extractValue(pythonCode, [
    /MODEL\s*=\s*\{[^}]*"provider"\s*:\s*["']([^"']+)["']/,
    /studio\.create_agent\(\s*[\s\S]*?provider\s*=\s*["']([^"']+)["']/,
  ]) || "openai";

  const model = extractValue(pythonCode, [
    /MODEL\s*=\s*\{[^}]*"name"\s*:\s*["']([^"']+)["']/,
    /studio\.create_agent\(\s*[\s\S]*?provider\s*=\s*["']([^"']+)["']/,
  ]) || provider;

  const tempMatch = pythonCode.match(/["']?temperature["']?\s*:\s*([\d.]+)/);
  const temperature = tempMatch ? parseFloat(tempMatch[1]) : 0.2;

  return {
    name: agentName,
    agent_role: role,
    agent_goal: goal,
    agent_instructions: instructions,
    provider_id: provider,
    model,
    temperature,
    top_p: 1.0,
  };
}

module.exports = { translateToLyzrPayload };
