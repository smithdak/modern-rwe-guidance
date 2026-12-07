export function reciprocalRankFusion(
  rankings: ReadonlyArray<ReadonlyArray<{ id: string; score: number }>>,
  k: number = 60,
): Array<{ id: string; score: number }> {
  const fused = new Map<string, number>();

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
