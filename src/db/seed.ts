import type { SQLiteDatabase } from 'expo-sqlite';
import foods from './foods.json' with { type: 'json' };
import { CREATE_FOODS_TABLE, CREATE_META_TABLE } from './schema.ts';

export async function seedDatabase(db: SQLiteDatabase) {
  await db.execAsync(CREATE_FOODS_TABLE);
  await db.execAsync(CREATE_META_TABLE);

  const result = await db.getFirstAsync<{ value: string }>('SELECT value FROM meta WHERE key = ?', [
    'db_version',
  ]);

  if (result?.value === '1') {
    return;
  }

  await db.withTransactionAsync(async () => {
    for (const food of foods) {
      await db.runAsync(
        `INSERT OR REPLACE INTO foods (id, name, aliases, category, purines_per_serving, purines_per_100g, serving_size, tier, tier_override, tip, source)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          food.id,
          food.name,
          JSON.stringify(food.aliases),
          food.category,
          food.purinesPerServing,
          food.purinesPer100g,
          food.servingSize,
          food.tier,
          food.tierOverride ? 1 : 0,
          food.tip,
          food.source,
        ],
      );
    }

    await db.runAsync('INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)', [
      'db_version',
      '1',
    ]);
  });
}
