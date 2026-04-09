export type OrderType = "dine-in" | "takeaway";

export type CartLine = {
  menuItemId: string;
  name: string;
  unitPrice: number;
  qty: number;
  image?: string;
  category?: string;
};

export type CartState = {
  orderType: OrderType;
  items: CartLine[];
  notes: string;
};

export const EMPTY_CART: CartState = {
  orderType: "takeaway",
  items: [],
  notes: "",
};

