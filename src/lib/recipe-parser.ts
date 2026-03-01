import type { Food, MatchedIngredient, RecipeResult } from '../types/index.ts';
import { matchIngredient, normalizeIngredient } from './ingredient-match.ts';
import { getWorstTier } from './scoring.ts';

function extractTitle(html: string): string {
  const ogMatch = html.match(/<meta[^>]*property="og:title"[^>]*content="([^"]*)"[^>]*>/i);
  if (ogMatch?.[1]) return ogMatch[1];

  const titleMatch = html.match(/<title[^>]*>([^<]*)<\/title>/i);
  if (titleMatch?.[1]) return titleMatch[1].trim();

  return 'Unknown Recipe';
}

function extractIngredientsFromJsonLD(html: string): string[] {
  const scriptRegex = /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi;
  let match;

  while ((match = scriptRegex.exec(html)) !== null) {
    try {
      const json = JSON.parse(match[1]);
      const recipes = Array.isArray(json) ? json : [json];

      for (const item of recipes) {
        if (item['@type'] === 'Recipe' && Array.isArray(item.recipeIngredient)) {
          return item.recipeIngredient as string[];
        }
        if (item['@graph'] && Array.isArray(item['@graph'])) {
          for (const node of item['@graph']) {
            if (node['@type'] === 'Recipe' && Array.isArray(node.recipeIngredient)) {
              return node.recipeIngredient as string[];
            }
          }
        }
      }
    } catch {
      // Invalid JSON, try next script tag
    }
  }

  return [];
}

function extractIngredientsFromHTML(html: string): string[] {
  const ingredients: string[] = [];

  // Try common recipe ingredient patterns
  const patterns = [
    /itemprop="recipeIngredient"[^>]*>([^<]+)</gi,
    /class="[^"]*wprm-recipe-ingredient[^"]*"[^>]*>([\s\S]*?)<\/li>/gi,
    /class="[^"]*ingredient[^"]*"[^>]*>([^<]+)</gi,
  ];

  for (const pattern of patterns) {
    let m;
    while ((m = pattern.exec(html)) !== null) {
      const text = m[1].replace(/<[^>]*>/g, '').trim();
      if (text) ingredients.push(text);
    }
    if (ingredients.length > 0) break;
  }

  return ingredients;
}

function generateSmartTip(ingredients: MatchedIngredient[], allFoods: Food[]): string | null {
  const redIngredient = ingredients.find((i) => i.food?.tier === 'red' && i.matched);

  if (redIngredient?.food) {
    const greenAlternative = allFoods.find(
      (f) =>
        f.tier === 'green' &&
        f.category === redIngredient.food!.category &&
        f.id !== redIngredient.food!.id,
    );

    if (greenAlternative) {
      return `Try swapping ${redIngredient.food.name} for ${greenAlternative.name} to lower the purine content.`;
    }

    return `Consider reducing or removing ${redIngredient.food.name} — it's high in purines.`;
  }

  return null;
}

export async function parseRecipe(url: string, allFoods: Food[]): Promise<RecipeResult> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);

  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'GoutSafe/1.0',
      },
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch recipe: ${response.status}`);
    }

    const html = await response.text();

    let rawIngredients = extractIngredientsFromJsonLD(html);
    if (rawIngredients.length === 0) {
      rawIngredients = extractIngredientsFromHTML(html);
    }

    if (rawIngredients.length === 0) {
      throw new Error(
        'Could not find ingredients on this page. Try a recipe from a major cooking site.',
      );
    }

    const ingredients: MatchedIngredient[] = rawIngredients.map((raw) => {
      const normalized = normalizeIngredient(raw);
      const food = matchIngredient(normalized, allFoods);
      return {
        food,
        matched: food !== null,
        raw,
      };
    });

    const matchedFoods = ingredients.filter((i) => i.matched && i.food).map((i) => i.food!);

    const totalPurines = matchedFoods.reduce((sum, f) => sum + f.purinesPerServing, 0);

    const overallTier = getWorstTier(matchedFoods.map((f) => f.tier));
    const smartTip = generateSmartTip(ingredients, allFoods);
    const title = extractTitle(html);

    return {
      ingredients,
      overallTier,
      smartTip,
      sourceUrl: url,
      title,
      totalPurines,
    };
  } finally {
    clearTimeout(timeout);
  }
}
