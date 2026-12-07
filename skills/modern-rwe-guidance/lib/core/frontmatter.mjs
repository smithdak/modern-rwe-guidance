                                    
                                
               
                  
 

function stripQuotes(value        )         {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function parseScalar(raw        )          {
  const trimmed = raw.trim();
  if (trimmed === "true") {
    return true;
  }
  if (trimmed === "false") {
    return false;
  }
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
    return Number(trimmed);
  }
  if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
    const inner = trimmed.slice(1, -1).trim();
    if (!inner) {
      return [];
    }
    return inner
      .split(",")
      .map((item) => stripQuotes(item))
      .filter(Boolean);
  }
  return stripQuotes(trimmed);
}

export function parseFrontmatter(markdown        )                           {
  const normalized = markdown.replace(/\r\n/g, "\n");
  if (!normalized.startsWith("---\n")) {
    return null;
  }

  const endMarker = "\n---\n";
  const endIdx = normalized.indexOf(endMarker, 4);
  if (endIdx === -1) {
    if (normalized.endsWith("\n---")) {
      const rawYaml = normalized.slice(4, normalized.length - 4);
      return { data: parseYamlLines(rawYaml), body: "", rawYaml };
    }
    return null;
  }

  const rawYaml = normalized.slice(4, endIdx);
  const body = normalized.slice(endIdx + endMarker.length);
  return {
    data: parseYamlLines(rawYaml),
    body,
    rawYaml,
  };
}

function parseYamlLines(rawYaml        )                          {
  const lines = rawYaml.split("\n");
  const data                          = {};
  let activeArrayKey                = null;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }

    if (activeArrayKey && /^\s*-\s+/.test(line)) {
      const itemVal = line.replace(/^\s*-\s+/, "").trim();
      const arr = data[activeArrayKey];
      if (Array.isArray(arr)) {
        arr.push(stripQuotes(itemVal));
      }
      continue;
    }

    const colonIdx = line.indexOf(":");
    if (colonIdx === -1) {
      activeArrayKey = null;
      continue;
    }

    const key = line.slice(0, colonIdx).trim();
    const rest = line.slice(colonIdx + 1).trim();
    if (!key) {
      activeArrayKey = null;
      continue;
    }

    if (rest === "") {
      data[key] = [];
      activeArrayKey = key;
    } else {
      data[key] = parseScalar(rest);
      activeArrayKey = null;
    }
  }

  return data;
}
