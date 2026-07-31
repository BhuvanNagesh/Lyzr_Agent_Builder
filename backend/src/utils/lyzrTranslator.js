function extractValue(code, patterns) {
  for (const p of patterns) {
    const m = code.match(p);
    if (m) return m[1].trim();
  }
  return null;
}

function resolveVariable(code, varName) {
  const re = new RegExp(`^${varName}\\s*=\\s*["']([^"']+)["']`, "m");
  const m = code.match(re);
  return m ? m[1].trim() : null;
}

function extractInstructions(code) {
  const m = code.match(/INSTRUCTIONS\s*=\s*"""([\s\S]*?)"""/);
  return m ? m[1].trim() : null;
}

const PROVIDER_DEFAULT_MODELS = {
  openai: "gpt-4o",
  anthropic: "claude-sonnet-4-5",
  google: "gemini-2.5-pro",
  meta: "llama-3.3-70b-versatile",
  perplexity: "sonar-pro",
  moonshot: "kimi",
  "aws-bedrock": "anthropic.claude-3-7-sonnet-20250219-v1:0",
};
const KNOWN_PROVIDERS = new Set(Object.keys(PROVIDER_DEFAULT_MODELS));

function splitProviderModel(val) {
  if (!val) return { provider: "openai", model: "gpt-4o" };
  const slashIdx = val.indexOf("/");
  if (slashIdx !== -1) {
    return { provider: val.slice(0, slashIdx), model: val.slice(slashIdx + 1) };
  }
  const known = {
    "gpt": "openai", "o1": "openai", "o3": "openai", "o4": "openai",
    "claude": "anthropic", "gemini": "google", "llama": "meta",
    "sonar": "perplexity", "kimi": "moonshot", "nova": "aws-bedrock",
  };
  const prefix = Object.keys(known).find(k => val.startsWith(k));
  if (prefix) {
    return { provider: known[prefix], model: val };
  }
  if (KNOWN_PROVIDERS.has(val)) {
    return { provider: val, model: PROVIDER_DEFAULT_MODELS[val] };
  }
  return { provider: "openai", model: "gpt-4o" };
}

function translateToLyzrPayload(pythonCode) {
  // Strip comments so commented-out code never matches patterns.
  // First strip full-line comments, then inline comments (but leave # inside strings intact).
  const code = pythonCode
    .replace(/^\s*#.*$/gm, '')
    .replace(/(["'])(?:(?!\1|\\).|\\.)*\1|#[^\n]*/g, m => m.startsWith('#') ? '' : m);

  const agentName = extractValue(code, [
    /studio\.create_agent\(\s*name\s*=\s*["']([^"']+)["']/,
    /AGENT_NAME\s*=\s*["']([^"']+)["']/,
    /REQUIREMENTS\s*=\s*\{[^}]*"agent_name"\s*:\s*["']([^"']+)["']/,
    /name\s*=\s*["']([^"']+)["']/,
  ]) || "Custom Agent";

  const role = extractValue(code, [
    /ROLE\s*=\s*["']([^"']+)["']/,
    /role\s*=\s*["']([^"']+)["']/,
    /studio\.create_agent\(\s*[\s\S]*?role\s*=\s*([A-Z_]+)/,
  ]) || "Specialized assistant";

  const goal = extractValue(code, [
    /GOAL\s*=\s*["']([^"']+)["']/,
    /goal\s*=\s*["']([^"']+)["']/,
  ]) || "Resolve user requests";

  const instructions = extractInstructions(code) || "";

  // Provider: prefer MODEL dict, then provider= quoted, then PROVIDER variable
  const rawProvider = extractValue(code, [
    /MODEL\s*=\s*\{[^}]*"provider"\s*:\s*["']([^"']+)["']/,
    /studio\.create_agent\(\s*[\s\S]*?provider\s*=\s*["']([^"']+)["']/,
  ]) || resolveVariable(code, "PROVIDER") || "openai";

  // Model: prefer MODEL dict name, then PROVIDER variable, then rawProvider
  const rawModel = extractValue(code, [
    /MODEL\s*=\s*\{[^}]*"name"\s*:\s*["']([^"']+)["']/,
  ]) || resolveVariable(code, "PROVIDER") || rawProvider;

  const { provider, model } = splitProviderModel(rawModel);

  // Temperature
  const tempMatch = code.match(/["']?temperature["']?\s*:\s*([\d.]+)/)
    || code.match(/TEMPERATURE\s*=\s*([\d.]+)/);
  const temperature = tempMatch ? parseFloat(tempMatch[1]) : 0.2;

  // Top-p
  const topPMatch = code.match(/["']?top_p["']?\s*:\s*([\d.]+)/)
    || code.match(/TOP_P\s*=\s*([\d.]+)/);
  const topP = topPMatch ? parseFloat(topPMatch[1]) : 1.0;

  // Memory
  const memMatch = code.match(/MEMORY_MESSAGES\s*=\s*(\d+)/)
    || code.match(/memory\s*=\s*(\d+)/);
  const memory = memMatch ? parseInt(memMatch[1], 10) : null;

  // Structured output
  const structuredOutputMatch = code.match(/response_model\s*=\s*(\w+)/);
  const response_model = structuredOutputMatch ? structuredOutputMatch[1] : null;

  // File output
  const fileOutput = /file_output\s*=\s*True/.test(code);

  // Image model
  const imageModelMatch = code.match(/image_model\s*=\s*(\w+\.\w+)/);
  const image_model = imageModelMatch ? imageModelMatch[1] : null;

  // Evaluation features
  const reflection = /reflection\s*=\s*True|\.enable_reflection\(\)/.test(code);
  const bias_check = /bias_check\s*=\s*True|\.enable_bias_check\(\)/.test(code);
  const llm_judge = /llm_judge\s*=\s*True|\.enable_llm_judge\(\)/.test(code);
  const groundednessMatch = code.match(/groundedness_facts\s*=\s*(\[[\s\S]*?\])/);
  let groundedness_facts = null;
  if (groundednessMatch) {
    try {
      groundedness_facts = JSON.parse(groundednessMatch[1].replace(/'/g, '"'));
    } catch {
      console.warn("Failed to parse groundedness_facts, skipping. Matched:", groundednessMatch[1].substring(0, 200));
    }
  }

  // Streaming
  const stream = /stream\s*=\s*True/.test(code);

  return {
    name: agentName,
    agent_role: role,
    agent_goal: goal,
    agent_instructions: instructions,
    provider_id: provider,
    model,
    temperature,
    top_p: topP,
    memory,
    response_model,
    file_output: fileOutput,
    image_model,
    reflection,
    bias_check,
    llm_judge,
    groundedness_facts,
    stream,
  };
}

module.exports = { translateToLyzrPayload };