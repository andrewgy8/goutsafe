import type { SQLiteDatabase } from 'expo-sqlite';
import type { Food, FoodCategory } from '../types/index.ts';

interface FoodRow {
  aliases: string;
  category: string;
  id: string;
  name: string;
  purines_per_100g: number;
  purines_per_serving: number;
  serving_size: string;
  source: string;
  tier: string;
  tier_override: number;
  tip: string;
}

function rowToFood(row: FoodRow): Food {
  return {
    aliases: JSON.parse(row.aliases) as string[],
    category: row.category as FoodCategory,
    id: row.id,
    name: row.name,
    purinesPer100g: row.purines_per_100g,
    purinesPerServing: row.purines_per_serving,
    servingSize: row.serving_size,
    source: row.source as 'estimated' | 'measured',
    tier: row.tier as Food['tier'],
    tierOverride: row.tier_override === 1,
    tip: row.tip,
  };
}

export async function searchFoods(db: SQLiteDatabase, query: string): Promise<Food[]> {
  const pattern = `%${query}%`;
  const rows = await db.getAllAsync<FoodRow>(
    `SELECT * FROM foods WHERE name LIKE ? OR aliases LIKE ? ORDER BY
      CASE tier WHEN 'green' THEN 0 WHEN 'yellow' THEN 1 WHEN 'red' THEN 2 END`,
    [pattern, pattern],
  );
  return rows.map(rowToFood);
}

export async function getFoodById(db: SQLiteDatabase, id: string): Promise<Food | null> {
  const row = await db.getFirstAsync<FoodRow>('SELECT * FROM foods WHERE id = ?', [id]);
  return row ? rowToFood(row) : null;
}

export async function getFoodsByCategory(
  db: SQLiteDatabase,
  category: FoodCategory,
): Promise<Food[]> {
  const rows = await db.getAllAsync<FoodRow>(
    `SELECT * FROM foods WHERE category = ? ORDER BY
      CASE tier WHEN 'green' THEN 0 WHEN 'yellow' THEN 1 WHEN 'red' THEN 2 END,
      name`,
    [category],
  );
  return rows.map(rowToFood);
}

export async function getAllFoods(db: SQLiteDatabase): Promise<Food[]> {
  const rows = await db.getAllAsync<FoodRow>(`SELECT * FROM foods ORDER BY name`);
  return rows.map(rowToFood);
}
