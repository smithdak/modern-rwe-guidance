export interface TfIdfDocEntry {
  id: string;
  norm: number;
  weights: Record<string, number>;
}

export interface TfIdfIndex {
  idf: Record<string, number>;
  docs: TfIdfDocEntry[];
}

export function buildTfIdfIndex(
  docsInput: ReadonlyArray<{ id: string; tokens: string[] }>,
): TfIdfIndex {
  const docCount = docsInput.length;
  const df: Record<string, number> = {};

  for (const doc of docsInput) {
    const seen = new Set(doc.tokens);
    for (const tok of seen) {
      df[tok] = (df[tok] ?? 0) + 1;
    }
  }

  const idf: Record<string, number> = {};
  for (const [term, count] of Object.entries(df)) {
    idf[term] = Math.log((docCount + 1) / (count + 1)) + 1;
  }

  const docs: TfIdfDocEntry[] = [];
  for (const doc of docsInput) {
    const counts: Record<string, number> = {};
    for (const tok of doc.tokens) {
      counts[tok] = (counts[tok] ?? 0) + 1;
    }

    const weights: Record<string, number> = {};
    let sumSq = 0;
    for (const [term, freq] of Object.entries(counts)) {
      const tf = 1 + Math.log(freq);
      const w = tf * (idf[term] ?? 1);
      weights[term] = w;
      sumSq += w * w;
    }

    docs.push({
      id: doc.id,
      norm: Math.sqrt(sumSq) || 1,
      weights,
    });
  }

  return { idf, docs };
}

export function scoreTfIdf(
  index: TfIdfIndex,
  queryTokens: readonly string[],
): Array<{ id: string; score: number }> {
  const qCounts: Record<string, number> = {};
  for (const tok of queryTokens) {
    qCounts[tok] = (qCounts[tok] ?? 0) + 1;
  }

  const qWeights: Record<string, number> = {};
  let qSumSq = 0;
  for (const [term, freq] of Object.entries(qCounts)) {
    const idfVal = index.idf[term];
    if (!idfVal) {
      continue;
    }
    const w = (1 + Math.log(freq)) * idfVal;
    qWeights[term] = w;
    qSumSq += w * w;
  }

  if (qSumSq === 0) {
    return [];
  }
  const qNorm = Math.sqrt(qSumSq);

  const results: Array<{ id: string; score: number }> = [];
  for (const doc of index.docs) {
    let dot = 0;
    for (const [term, qw] of Object.entries(qWeights)) {
      const dw = doc.weights[term];
      if (dw) {
        dot += qw * dw;
      }
    }
    if (dot > 0) {
      results.push({
        id: doc.id,
        score: dot / (doc.norm * qNorm),
      });
    }
  }

  results.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
  return results;
}
