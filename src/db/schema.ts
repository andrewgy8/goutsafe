export const CREATE_FOODS_TABLE = `
  CREATE TABLE IF NOT EXISTS foods (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    aliases TEXT NOT NULL,
    category TEXT NOT NULL,
    purines_per_serving REAL NOT NULL,
    purines_per_100g REAL NOT NULL,
    serving_size TEXT NOT NULL,
    tier TEXT NOT NULL,
    tier_override INTEGER NOT NULL DEFAULT 0,
    tip TEXT NOT NULL,
    source TEXT NOT NULL
  );
`;

export const CREATE_META_TABLE = `
  CREATE TABLE IF NOT EXISTS meta (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`;
