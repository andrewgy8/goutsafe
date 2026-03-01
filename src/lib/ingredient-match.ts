import type { Food } from '../types/index.ts';

const STRIP_QUANTITIES =
  /\b\d+[\d./]*\s*(oz|lb|lbs|g|kg|cup|cups|tbsp|tsp|ml|l|piece|pieces|can|cans|slice|slices|large|medium|small|cloves?|heads?|stalks?|bunche?s?)?\b/gi;

const STRIP_ADJECTIVES =
  /\b(boneless|skinless|fresh|frozen|organic|diced|chopped|minced|sliced|shredded|cooked|raw|dry|dried|canned|rinsed|drained|whole|ground|lean|extra|finely|roughly|thinly|peeled|trimmed|deveined|pitted|halved|quartered|cubed|crushed|grated|melted|softened|room temperature|to taste|optional|divided|packed|sifted|unsalted|salted)\b/gi;

export function normalizeIngredient(raw: string): string {
  return raw
    .replace(STRIP_QUANTITIES, '')
    .replace(STRIP_ADJECTIVES, '')
    .replace(/[(),]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0) as number[]);

  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] =
        a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }

  return dp[m][n];
}

export function matchIngredient(normalized: string, foods: Food[]): Food | null {
  // 1. Exact substring match against name + aliases
  for (const food of foods) {
    const nameLower = food.name.toLowerCase();
    if (normalized.includes(nameLower) || nameLower.includes(normalized)) {
      return food;
    }
    for (const alias of food.aliases) {
      const aliasLower = alias.toLowerCase();
      if (normalized.includes(aliasLower) || aliasLower.includes(normalized)) {
        return food;
      }
    }
  }

  // 2. Levenshtein distance fallback
  let bestMatch: Food | null = null;
  let bestDistance = Infinity;

  for (const food of foods) {
    const names = [food.name.toLowerCase(), ...food.aliases.map((a) => a.toLowerCase())];
    for (const name of names) {
      const dist = levenshtein(normalized, name);
      if (dist < bestDistance) {
        bestDistance = dist;
        bestMatch = food;
      }
    }
  }

  return bestDistance <= 3 ? bestMatch : null;
}
