export const MENU_CATEGORIES = [
  "Burgers",
  "Sandwiches",
  "Rolls",
  "Momos",
  "Fries & Loaded Fries",
  "Shakes & Drinks",
  "Desserts",
  "Maggi & Starters",
] as const;

export type MenuCategory = (typeof MENU_CATEGORIES)[number];

export const MENU_TAGS = [
  "Trending",
  "Spicy",
  "Veg",
  "Non-Veg",
  "Cheesy",
  "Cold",
  "Hot",
] as const;

export type MenuTag = (typeof MENU_TAGS)[number];

