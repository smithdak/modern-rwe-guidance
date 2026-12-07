#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { gunzipSync } from "node:zlib";
import { resolveSkillBaseDir } from "./lib/core/data-dir.mjs";
import { loadMrgConfig } from "./lib/core/mrgrc.mjs";
import {                 scoreBM25, tokenize } from "./lib/rag/bm25.mjs";
import { loadGuideEntries } from "./lib/rag/guides.mjs";
import { reciprocalRankFusion } from "./lib/rag/rrf.mjs";
import { scoreTfIdf,                 } from "./lib/rag/tfidf.mjs";

                                     
                  
               
                  
                    
 

                                   
             
                      
 

export function loadSearchIndex(
  baseDir         = resolveSkillBaseDir(),
)                     {
  const indexPath = path.join(baseDir, "gen", "search-index.json.gz");
  if (!existsSync(indexPath)) {
    throw new Error(
      `Missing compiled search index at ${indexPath}. Run "npm run build" first.`,
    );
  }
  const gz = readFileSync(indexPath);
  const raw = gunzipSync(gz).toString("utf8");
  return JSON.parse(raw)                      ;
}

export function searchGuides(
  query        ,
  options   
                   
                      
                                  
                     
    = {},
)                     {
  const baseDir = options.baseDir ?? resolveSkillBaseDir();
  const limit = options.limit ?? 10;
  const entries = loadGuideEntries(baseDir);
  const entryMap = new Map(entries.map((e) => [e.id, e]));

  const queryTokens = tokenize(query);
  if (queryTokens.length === 0) {
    return [];
  }

  const index = loadSearchIndex(baseDir);
  const bm25Ranked = scoreBM25(index.bm25, queryTokens);
  const tfidfRanked = scoreTfIdf(index.tfidf, queryTokens);
  const fused = reciprocalRankFusion(
    [bm25Ranked, tfidfRanked],
    index.rrfK || 60,
  );

  const results                     = [];
  for (const item of fused) {
    const meta = entryMap.get(item.id);
    if (!meta) {
      continue;
    }
    if (!options.includeExperimental && meta.experimentalGuide) {
      continue;
    }
    if (options.category && meta.category !== options.category) {
      continue;
    }
    results.push({
      id: meta.id,
      description: meta.description,
    });
    if (results.length >= limit) {
      break;
    }
  }

  return results;
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === import.meta.filename
) {
  const query = process.argv.slice(2).join(" ").trim();
  if (!query) {
    process.stderr.write("Usage: search <query>\n");
    process.exit(1);
  }
  const { config } = loadMrgConfig(process.cwd());
  const results = searchGuides(query, {
    includeExperimental: config.allowExperimentalGuides,
  });
  process.stdout.write(JSON.stringify(results, null, 2) + "\n");
}
