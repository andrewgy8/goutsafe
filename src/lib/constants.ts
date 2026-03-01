import type { FoodCategory, Tier } from '../types/index.ts';

export const DAILY_PURINE_LIMIT = 400;

export const TIER_THRESHOLDS = { green: 100, yellow: 200 } as const;

export const TIER_CONFIG: Record<
  Tier,
  { color: string; description: string; emoji: string; label: string }
> = {
  green: {
    color: '#22c55e',
    description: 'Low purine — generally safe for gout',
    emoji: '\u2705',
    label: 'Safe',
  },
  red: {
    color: '#ef4444',
    description: 'High purines — avoid or strictly limit',
    emoji: '\uD83D\uDEAB',
    label: 'Avoid',
  },
  yellow: {
    color: '#f59e0b',
    description: 'Moderate purines — eat in small portions',
    emoji: '\u26A0\uFE0F',
    label: 'Caution',
  },
};

export const CATEGORIES: FoodCategory[] = [
  'Seafood',
  'Poultry',
  'Red Meat',
  'Pork',
  'Organ Meat',
  'Vegetables',
  'Fruits',
  'Grains',
  'Dairy & Eggs',
  'Legumes',
  'Beverages',
];
