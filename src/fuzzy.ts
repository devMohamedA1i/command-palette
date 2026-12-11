export interface PaletteItem {
  id: string;
  title: string;
  group?: string;
  keywords?: string[];
  action?: () => void;
}

export interface FuzzyResult<T> {
  item: T;
  score: number;
  matches: number[];
}

export function fuzzyScore(query: string, text: string): { score: number; matches: number[] } {
  const q = query.toLowerCase();
  const t = text.toLowerCase();
  if (!q) return { score: 0, matches: [] };
  let best = -1;
  let bestMatches: number[] = [];
  for (let start = 0; start < t.length; start += 1) {
    let qi = 0;
    const matches: number[] = [];
    let last = -1;
    let penalty = 0;
    for (let i = start; i < t.length && qi < q.length; i += 1) {
      if (t[i] === q[qi]) {
        if (last >= 0 && i > last + 1) penalty += i - last - 1;
        matches.push(i);
        last = i;
        qi += 1;
      }
    }
    if (qi === q.length) {
      const wordStartBonus = matches.filter(
        (idx) => idx === 0 || /[\s\-_\/]/.test(t[idx - 1] ?? ""),
      ).length;
      const score = 100 - penalty * 3 + wordStartBonus * 10 - start;
      if (score > best) {
        best = score;
        bestMatches = matches;
      }
    }
  }
  return best < 0 ? { score: -1, matches: [] } : { score: best, matches: bestMatches };
}

export function searchItems<T extends PaletteItem>(items: T[], query: string, limit = 20): FuzzyResult<T>[] {
  if (!query.trim()) return items.slice(0, limit).map((item) => ({ item, score: 0, matches: [] }));
  const results: FuzzyResult<T>[] = [];
  for (const item of items) {
    const candidates = [item.title, item.group ?? "", ...(item.keywords ?? [])];
    let best = { score: -1, matches: [] as number[] };
    for (const candidate of candidates) {
      const result = fuzzyScore(query, candidate);
      if (result.score > best.score) best = result;
    }
    if (best.score >= 0) results.push({ item, score: best.score, matches: best.matches });
  }
  return results.sort((a, b) => b.score - a.score).slice(0, limit);
}

export function groupResults<T extends PaletteItem>(results: FuzzyResult<T>[]): Map<string, FuzzyResult<T>[]> {
  const groups = new Map<string, FuzzyResult<T>[]>();
  for (const result of results) {
    const key = result.item.group ?? "General";
    groups.set(key, [...(groups.get(key) ?? []), result]);
  }
  return groups;
}
