export interface BM25DocEntry {
  id: string;
  len: number;
  tf: Record<string, number>;
}

export interface BM25Index {
  k1: number;
  b: number;
  avgDocLen: number;
  docCount: number;
  df: Record<string, number>;
  docs: BM25DocEntry[];
}

const STOP_WORDS = new Set([
  "the",
  "and",
  "for",
  "that",
  "this",
  "with",
  "from",
  "are",
  "was",
  "were",
  "not",
  "but",
  "have",
  "has",
  "had",
  "into",
  "such",
  "than",
  "then",
  "when",
  "where",
  "which",
  "while",
  "will",
  "can",
  "may",
  "must",
  "should",
  "use",
  "using",
  "used",
  "all",
  "any",
  "per",
  "via",
]);

export function tokenize(text: string): string[] {
  const normalized = text
    .toLowerCase()
    .replace(/([a-z0-9])([/._-])([a-z0-9])/g, "$1 $3")
    .replace(/[^a-z0-9]+/g, " ");

  const rawTokens = normalized.split(/\s+/).filter(Boolean);
  const tokens: string[] = [];
  for (const tok of rawTokens) {
    if (tok.length < 2 && !/^\d$/.test(tok)) {
      continue;
    }
    if (STOP_WORDS.has(tok)) {
      continue;
    }
    tokens.push(tok);
  }
  return tokens;
}

export function buildBM25Index(
  docsInput: ReadonlyArray<{ id: string; tokens: string[] }>,
  k1: number = 1.5,
  b: number = 0.75,
): BM25Index {
  const df: Record<string, number> = {};
  const docs: BM25DocEntry[] = [];
  let totalLen = 0;

  for (const doc of docsInput) {
    const tf: Record<string, number> = {};
    const seen = new Set<string>();
    for (const tok of doc.tokens) {
      tf[tok] = (tf[tok] ?? 0) + 1;
      if (!seen.has(tok)) {
        seen.add(tok);
        df[tok] = (df[tok] ?? 0) + 1;
      }
    }
    docs.push({
      id: doc.id,
      len: doc.tokens.length,
      tf,
    });
    totalLen += doc.tokens.length;
  }

  const docCount = docs.length;
  const avgDocLen = docCount > 0 ? totalLen / docCount : 1;

  return {
    k1,
    b,
    avgDocLen,
    docCount,
    df,
    docs,
  };
}

export function scoreBM25(
  index: BM25Index,
  queryTokens: readonly string[],
): Array<{ id: string; score: number }> {
  const uniqueQuery = Array.from(new Set(queryTokens));
  const results: Array<{ id: string; score: number }> = [];

  for (const doc of index.docs) {
    let score = 0;
    for (const term of uniqueQuery) {
      const freq = doc.tf[term] ?? 0;
      if (freq === 0) {
        continue;
      }
      const docFreq = index.df[term] ?? 0;
      const idf = Math.log(
        (index.docCount - docFreq + 0.5) / (docFreq + 0.5) + 1,
      );
      const norm =
        freq * (index.k1 + 1) /
        (freq + index.k1 * (1 - index.b + index.b * (doc.len / index.avgDocLen)));
      score += idf * norm;
    }
    if (score > 0) {
      results.push({ id: doc.id, score });
    }
  }

  results.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
  return results;
}
