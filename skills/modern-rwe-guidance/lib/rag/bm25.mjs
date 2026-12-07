                               
             
              
                             
 

                            
             
            
                    
                   
                             
                       
 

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

export function tokenize(text        )           {
  const normalized = text
    .toLowerCase()
    .replace(/([a-z0-9])([/._-])([a-z0-9])/g, "$1 $3")
    .replace(/[^a-z0-9]+/g, " ");

  const rawTokens = normalized.split(/\s+/).filter(Boolean);
  const tokens           = [];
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
  docsInput                                                 ,
  k1         = 1.5,
  b         = 0.75,
)            {
  const df                         = {};
  const docs                 = [];
  let totalLen = 0;

  for (const doc of docsInput) {
    const tf                         = {};
    const seen = new Set        ();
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
  index           ,
  queryTokens                   ,
)                                       {
  const uniqueQuery = Array.from(new Set(queryTokens));
  const results                                       = [];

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
