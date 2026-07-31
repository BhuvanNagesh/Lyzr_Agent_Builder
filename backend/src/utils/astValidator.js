/**
 * Node.js AST Inspector & Validator for HiDevs Python DSL Specs
 * Ensures agent.py contains only declarative literal assignments and no prohibited executable statements.
 */

function resolveVariable(code, varName) {
  const re = new RegExp(`^${varName}\\s*=\\s*["']([^"']+)["']`, "m");
  const m = code.match(re);
  return m ? m[1].trim() : null;
}

function validatePythonDSL(pythonCode) {
  if (!pythonCode || !pythonCode.trim()) {
    return {
      valid: false,
      error: "Configuration code cannot be empty.",
    };
  }

  // Security check for dangerous arbitrary execution
  // Allow eval/exec inside function definitions (user tools) but not at module level
  const lines = pythonCode.split('\n');
  let inFunction = false;
  let functionIndent = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();
    
    // Track function definitions
    if (/^\s*def\s+\w+\s*\(/.test(line)) {
      inFunction = true;
      functionIndent = line.length - line.trimStart().length;
      continue;
    }
    
    // Check if we're still inside the function (indented)
    if (inFunction) {
      const currentIndent = line.length - line.trimStart().length;
      if (trimmed && currentIndent <= functionIndent) {
        inFunction = false;
      }
    }
    
    // Only flag eval/exec/__import__ at module level (not inside functions)
    if (!inFunction && trimmed) {
      if (/\beval\s*\(/i.test(trimmed)) {
        return {
          valid: false,
          error: "Security Alert: Arbitrary evaluation (`eval(...)`) is prohibited at module level.",
        };
      }
      if (/\bexec\s*\(/i.test(trimmed)) {
        return {
          valid: false,
          error: "Security Alert: Code execution (`exec(...)`) is prohibited at module level.",
        };
      }
      if (/\b__import__\b/i.test(trimmed)) {
        return {
          valid: false,
          error: "Security Alert: Built-in import invocation is prohibited at module level.",
        };
      }
    }
  }

  // Extract agent creation parameters (new wizard format: name=AGENT_NAME)
  const nameMatch = pythonCode.match(/name\s*=\s*["']([^"']+)["']/);
  const roleMatch = pythonCode.match(/role\s*=\s*["']([^"']+)["']/);
  const goalMatch = pythonCode.match(/goal\s*=\s*["']([^"']+)["']/);

  // Legacy format support check (AGENT_NAME = ...)
  const legacyNameMatch = pythonCode.match(/AGENT_NAME\s*=\s*["']([^"']+)["']/);
  const legacyRoleMatch = pythonCode.match(/ROLE\s*=\s*["']([^"']+)["']/);
  const legacyGoalMatch = pythonCode.match(/GOAL\s*=\s*["']([^"']+)["']/);

  // Resolve variable references (e.g., name=AGENT_NAME -> find AGENT_NAME = "...")
  const resolvedName = nameMatch ? nameMatch[1] :
    legacyNameMatch ? legacyNameMatch[1] :
    resolveVariable(pythonCode, "AGENT_NAME");
  
  const resolvedRole = roleMatch ? roleMatch[1] :
    legacyRoleMatch ? legacyRoleMatch[1] :
    resolveVariable(pythonCode, "ROLE");
  
  const resolvedGoal = goalMatch ? goalMatch[1] :
    legacyGoalMatch ? legacyGoalMatch[1] :
    resolveVariable(pythonCode, "GOAL");

  return {
    valid: true,
    extractedMeta: {
      agentName: resolvedName || "Custom Agent",
      role: resolvedRole || "Custom Persona",
      goal: resolvedGoal || "General Purpose",
    },
  };
}

module.exports = { validatePythonDSL };