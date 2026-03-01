import type { Tier } from '../types/index.ts';
import { DAILY_PURINE_LIMIT, TIER_THRESHOLDS } from './constants.ts';

export function calculateTier(purinesPer100g: number, tierOverride: boolean, tier: Tier): Tier {
  if (tierOverride) {
    return tier;
  }
  if (purinesPer100g < TIER_THRESHOLDS.green) {
    return 'green';
  }
  if (purinesPer100g <= TIER_THRESHOLDS.yellow) {
    return 'yellow';
  }
  return 'red';
}

export function calculateDailyPercent(purines: number): number {
  return Math.min((purines / DAILY_PURINE_LIMIT) * 100, 100);
}

const TIER_RANK: Record<Tier, number> = { green: 0, red: 2, yellow: 1 };

export function getWorstTier(tiers: Tier[]): Tier {
  if (tiers.length === 0) {
    return 'green';
  }
  return tiers.reduce((worst, t) => (TIER_RANK[t] > TIER_RANK[worst] ? t : worst));
}
