export type MenuItemView = {
  _id: string;
  name: string;
  price: number;
  category: string;
  image?: string;
  isBestSeller?: boolean;
  isRecommended?: boolean;
  tags?: string[];
};

