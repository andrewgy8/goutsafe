# GoutSafe - Gout Food Safety Checker

## Project Overview

GoutSafe is a mobile app that helps people with gout quickly determine if a food or recipe is safe to eat. The core value proposition is **instant, clear answers** — green/yellow/red safety ratings based on purine content.

## Tech Stack

- **Framework:** React Native with Expo (cross-platform iOS + Android)
- **Language:** TypeScript (strict mode)
- **Local Database:** SQLite via `expo-sqlite` for the food database
- **State Management:** Zustand for app state (favorites, recent searches, settings)
- **Navigation:** Expo Router (file-based routing)
- **Styling:** NativeWind (Tailwind CSS for React Native)
- **Testing:** Jest + React Native Testing Library

## Architecture Principles

- **Offline-first:** The app works entirely without internet. The food database is bundled with the app. The only feature requiring internet is Recipe Link parsing (fetching external URLs).
- **No backend:** No user accounts, no server, no cloud database. All user data (favorites, search history) is stored on-device.
- **Data updates ship with app updates:** When the food database is updated, a new app version is pushed to the stores. This is acceptable because nutritional purine data rarely changes.

## App Structure

```
src/
├── app/                    # Expo Router screens
│   ├── (tabs)/             # Tab-based navigation
│   │   ├── index.tsx       # Search screen (home)
│   │   ├── browse.tsx      # Browse by category
│   │   └── recipe.tsx      # Recipe link checker
│   ├── food/[id].tsx       # Food detail screen
│   └── _layout.tsx         # Root layout with tab bar
├── components/             # Reusable UI components
│   ├── FoodRow.tsx         # Food list item with tier badge
│   ├── TierBadge.tsx       # Green/Yellow/Red badge
│   ├── PurineBar.tsx       # Daily limit progress bar
│   └── SearchInput.tsx     # Search bar component
├── db/                     # Database layer
│   ├── foods.json          # Bundled food purine database
│   ├── schema.ts           # SQLite schema definitions
│   ├── seed.ts             # Database seeding from JSON
│   └── queries.ts          # All database query functions
├── lib/                    # Business logic
│   ├── scoring.ts          # Purine tier calculation logic
│   ├── recipe-parser.ts    # Recipe URL fetching + ingredient extraction
│   ├── ingredient-match.ts # Fuzzy matching recipe ingredients to DB
│   └── constants.ts        # Tier thresholds, daily limits, etc.
├── store/                  # Zustand stores
│   └── app-store.ts        # Favorites, recent searches, preferences
└── types/                  # Shared TypeScript types
    └── index.ts            # Food, Tier, Recipe, Ingredient types
```

## Data Model

### Food Entry

```typescript
interface Food {
  id: string;
  name: string;
  aliases: string[]; // Alternative names for search/matching
  category: FoodCategory;
  purinesPerServing: number; // mg per standard serving
  purinesPer100g: number; // mg per 100g (canonical measure)
  servingSize: string; // e.g., "100g", "1 large egg", "240ml"
  tier: 'green' | 'yellow' | 'red';
  tierOverride: boolean; // true if tier was manually set (e.g., beer)
  tip: string; // Brief health guidance
  source: 'measured' | 'estimated'; // Data confidence level
}
```

### Tier Scoring Logic

- **Green (Safe):** <100mg purines per 100g, OR vegetable-source purines (which research shows don't increase gout risk)
- **Yellow (Caution):** 100–200mg per 100g
- **Red (Avoid):** >200mg per 100g, OR special-case items (beer, high-fructose drinks) that raise uric acid through non-purine mechanisms
- Special cases use `tierOverride: true` with manually assigned tiers

### Daily Limit Reference

- ~400mg total purines per day is the commonly cited medical guideline
- Used for the percentage bar on food detail screens and recipe analysis

## Key Features

### 1. Food Search (Home Tab)

- Full-text search across food names and aliases
- Auto-suggest as user types
- Results show food name, category, purine content, and tier badge
- Recent searches persisted locally

### 2. Browse by Category (Browse Tab)

- Horizontal scrollable category pills
- Categories: Seafood, Poultry, Red Meat, Pork, Organ Meat, Vegetables, Fruits, Grains, Dairy & Eggs, Legumes, Beverages
- Foods sorted by tier within category (green first)

### 3. Recipe Link Checker (Recipe Tab)

- User pastes a URL from a recipe website
- App fetches the page and extracts ingredients via:
  1. JSON-LD structured data (`@type: "Recipe"`) — preferred
  2. Microdata/RDFa recipe markup — fallback
  3. Common HTML patterns (ingredient lists) — last resort
- Each extracted ingredient is fuzzy-matched against the food database
- Shows per-ingredient breakdown with tier badges
- Shows total estimated purine load for the full recipe
- Provides a smart tip (e.g., "swap shrimp for chicken to lower the score")
- Unmatched ingredients shown gracefully as "Unknown" rather than hidden

### 4. Food Detail Screen

- Large, clear tier indicator (green/yellow/red)
- Purine content per serving with daily limit percentage bar
- Contextual health tip
- Favorite/unfavorite toggle (heart icon)

## Ingredient Matching Strategy (for Recipe Parser)

Recipe text like "2 lbs boneless skinless chicken thighs" must be matched to "Chicken Thigh" in the database.

Approach:

1. Strip quantities and units (2, lbs, oz, cups, tbsp, etc.)
2. Strip common adjectives (boneless, skinless, fresh, frozen, organic, diced, chopped, minced, sliced)
3. Normalize remaining text to lowercase
4. Match against food `name` and `aliases` fields using substring + Levenshtein distance
5. If no match found, mark as "Unknown" — never silently skip ingredients

## Design System

- **Theme:** Dark mode primary (background: #0c0f14)
- **Typography:** DM Sans (body), Fraunces (headings/numbers)
- **Brand color:** Green (#22c55e) — represents safety and health
- **Tier colors:**
  - Green/Safe: #22c55e
  - Yellow/Caution: #f59e0b
  - Red/Avoid: #ef4444
- **Cards:** Subtle glass-morphism with rgba backgrounds and thin borders
- **Spacing:** 22px horizontal padding, generous vertical rhythm
- **Border radius:** 12-20px for cards, 30px for badges/pills

## Code Style & Conventions

- Use functional components with hooks exclusively
- Prefer `const` arrow functions for component definitions
- Co-locate styles with components using NativeWind classes
- Keep business logic in `lib/`, never in components
- All database access goes through `db/queries.ts` — components never import SQLite directly
- Use descriptive variable names; avoid abbreviations except well-known ones (id, db, etc.)
- Error boundaries around recipe parsing (network failures, malformed HTML)
- Always handle the empty state for every list/screen

## Important Notes

- The food database is the product. Accuracy of purine data is critical. Always cite data source.
- Purine values sourced from: Kaneko et al. (Japanese purine tables), Zöllner & Griebsch (German tables), supplemented by USDA FoodData Central for food metadata.
- Beer and high-fructose beverages are special cases — they're flagged as "red/avoid" despite low measured purines because they raise uric acid through non-purine mechanisms (alcohol inhibits excretion, fructose increases production). These use `tierOverride: true`.
- Vegetable-source purines (spinach, mushrooms, asparagus) are scored as "green" despite moderate purine levels, based on research showing they don't increase gout risk. These also use `tierOverride: true`.
- The app is a paid one-time purchase. No ads, no subscriptions, no tracking.
- Future features under consideration: photo-based meal detection (cloud vision API), saved recipes collection, barcode scanning.
