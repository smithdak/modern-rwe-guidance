export function reciprocalRankFusion(
  rankings                                                             ,
  k         = 60,
)                                       {
  const fused = new Map                ();

  for (const ranking of rankings) {
    for (let i = 0; i < ranking.length; i++) {
      const item = ranking[i];
      const contribution = 1 / (k + i + 1);
      fused.set(item.id, (fused.get(item.id) ?? 0) + contribution);
    }
  }

  return Array.from(fused.entries())
    .map(([id, score]) => ({ id, score }))
    .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
}
