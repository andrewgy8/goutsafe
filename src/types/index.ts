export type Tier = 'green' | 'red' | 'yellow';

export type FoodCategory =
  | 'Beverages'
  | 'Dairy & Eggs'
  | 'Fruits'
  | 'Grains'
  | 'Legumes'
  | 'Organ Meat'
  | 'Pork'
  | 'Poultry'
  | 'Red Meat'
  | 'Seafood'
  | 'Vegetables';

export interface Food {
  aliases: string[];
  category: FoodCategory;
  id: string;
  name: string;
  purinesPer100g: number;
  purinesPerServing: number;
  servingSize: string;
  source: 'estimated' | 'measured';
  tier: Tier;
  tierOverride: boolean;
  tip: string;
}

export interface MatchedIngredient {
  food: Food | null;
  matched: boolean;
  raw: string;
}

export interface RecipeResult {
  ingredients: MatchedIngredient[];
  overallTier: Tier;
  smartTip: string | null;
  sourceUrl: string;
  title: string;
  totalPurines: number;
}
