                                
                         
                        
                                          
 

const VALUE_FLAGS = new Set([
  "c",
  "category",
  "format",
  "output",
  "out",
  "guide",
  "max-files",
  "thresholds",
  "profile",
  "expiry-warn-days",
  "as-of",
  "site",
  "study",
  "skill",
  "agent",
  "target",
  "telemetry",
]);

export function parseCliArgs(argv                   )                {
  const positionals           = [];
  const flags                                   = {};

  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === "--") {
      positionals.push(...argv.slice(i + 1));
      break;
    }

    if (token.startsWith("--")) {
      const eqIdx = token.indexOf("=");
      if (eqIdx !== -1) {
        const key = token.slice(2, eqIdx);
        const val = token.slice(eqIdx + 1);
        flags[key] = val === "true" ? true : val === "false" ? false : val;
      } else {
        const key = token.slice(2);
        if (VALUE_FLAGS.has(key) && argv[i + 1] && !argv[i + 1].startsWith("-")) {
          flags[key] = argv[++i];
        } else {
          flags[key] = true;
        }
      }
      continue;
    }

    if (token.startsWith("-") && token.length > 1) {
      const short = token.slice(1);
      if (short === "c" && argv[i + 1] && !argv[i + 1].startsWith("-")) {
        flags.c = argv[++i];
      } else {
        for (const ch of short) {
          flags[ch] = true;
        }
      }
      continue;
    }

    positionals.push(token);
  }

  const command = positionals.length > 0 ? positionals[0] : null;
  const restPositionals = positionals.slice(1);

  return {
    command,
    positionals: restPositionals,
    flags,
  };
}
