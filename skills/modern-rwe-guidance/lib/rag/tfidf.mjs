                                
             
               
                                  
 

                             
                              
                        
 

export function buildTfIdfIndex(
  docsInput                                                 ,
)             {
  const docCount = docsInput.length;
  const df                         = {};

  for (const doc of docsInput) {
    const seen = new Set(doc.tokens);
    for (const tok of seen) {
      df[tok] = (df[tok] ?? 0) + 1;
    }
  }

  const idf                         = {};
  for (const [term, count] of Object.entries(df)) {
    idf[term] = Math.log((docCount + 1) / (count + 1)) + 1;
  }

  const docs                  = [];
  for (const doc of docsInput) {
    const counts                         = {};
    for (const tok of doc.tokens) {
      counts[tok] = (counts[tok] ?? 0) + 1;
    }

    const weights                         = {};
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
  index            ,
  queryTokens                   ,
)                                       {
  const qCounts                         = {};
  for (const tok of queryTokens) {
    qCounts[tok] = (qCounts[tok] ?? 0) + 1;
  }

  const qWeights                         = {};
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

  const results                                       = [];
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
