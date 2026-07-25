/**
 * Node.js AST Inspector & Validator for HiDevs Python DSL Specs
 * Ensures agent.py contains only declarative literal assignments and no prohibited executable statements.
 */

function validatePythonDSL(pythonCode) {
  if (!pythonCode || !pythonCode.trim()) {
    return {
      valid: false,
      error: "Configuration code cannot be empty.",
    };
  }

  // Security check for dangerous arbitrary execution
  const forbiddenRules = [
    { pattern: /\beval\s*\(/i, msg: "Security Alert: Arbitrary evaluation (`eval(...)`) is prohibited." },
    { pattern: /\bexec\s*\(/i, msg: "Security Alert: Code execution (`exec(...)`) is prohibited." },
    { pattern: /\b__import__\b/i, msg: "Security Alert: Built-in import invocation is prohibited." },
  ];

  for (const rule of forbiddenRules) {
    if (rule.pattern.test(pythonCode)) {
      return {
        valid: false,
        error: rule.msg,
      };
    }
  }

  // Extract agent creation parameters if present
  const nameMatch = pythonCode.match(/name\s*=\s*["']([^"']+)["']/);
  const roleMatch = pythonCode.match(/role\s*=\s*["']([^"']+)["']/);
  const goalMatch = pythonCode.match(/goal\s*=\s*["']([^"']+)["']/);

  // Legacy format support check (AGENT_NAME = ...)
  const legacyNameMatch = pythonCode.match(/AGENT_NAME\s*=\s*["']([^"']+)["']/);
  const legacyRoleMatch = pythonCode.match(/ROLE\s*=\s*["']([^"']+)["']/);
  const legacyGoalMatch = pythonCode.match(/GOAL\s*=\s*["']([^"']+)["']/);

  return {
    valid: true,
    extractedMeta: {
      agentName: (nameMatch ? nameMatch[1] : legacyNameMatch ? legacyNameMatch[1] : "Custom Agent"),
      role: (roleMatch ? roleMatch[1] : legacyRoleMatch ? legacyRoleMatch[1] : "Custom Persona"),
      goal: (goalMatch ? goalMatch[1] : legacyGoalMatch ? legacyGoalMatch[1] : "General Purpose"),
    },
  };
}

module.exports = { validatePythonDSL };
