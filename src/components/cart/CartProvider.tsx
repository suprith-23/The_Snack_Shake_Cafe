"use client";

import React, { createContext, useContext, useEffect, useMemo, useReducer } from "react";
import type { CartLine, CartState, OrderType } from "@/components/cart/cartTypes";
import { EMPTY_CART } from "@/components/cart/cartTypes";

type CartAction =
  | { type: "setOrderType"; orderType: OrderType }
  | { type: "setNotes"; notes: string }
  | { type: "add"; item: Omit<CartLine, "qty">; qty?: number }
  | { type: "setQty"; menuItemId: string; qty: number }
  | { type: "remove"; menuItemId: string }
  | { type: "clear" }
  | { type: "hydrate"; state: CartState };

function reducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "hydrate":
      return action.state;
    case "setOrderType":
      return { ...state, orderType: action.orderType };
    case "setNotes":
      return { ...state, notes: action.notes };
    case "add": {
      const qty = action.qty ?? 1;
      const existing = state.items.find((i) => i.menuItemId === action.item.menuItemId);
      if (existing) {
        return {
          ...state,
          items: state.items.map((i) =>
            i.menuItemId === action.item.menuItemId
              ? { ...i, qty: Math.min(99, i.qty + qty) }
              : i,
          ),
        };
      }
      return { ...state, items: [...state.items, { ...action.item, qty }] };
    }
    case "setQty":
      if (action.qty <= 0) {
        return { ...state, items: state.items.filter((i) => i.menuItemId !== action.menuItemId) };
      }
      return {
        ...state,
        items: state.items.map((i) =>
          i.menuItemId === action.menuItemId ? { ...i, qty: Math.min(99, action.qty) } : i,
        ),
      };
    case "remove":
      return { ...state, items: state.items.filter((i) => i.menuItemId !== action.menuItemId) };
    case "clear":
      return EMPTY_CART;
    default:
      return state;
  }
}

type CartContextValue = {
  state: CartState;
  itemCount: number;
  subtotal: number;
  setOrderType: (t: OrderType) => void;
  setNotes: (notes: string) => void;
  addItem: (item: Omit<CartLine, "qty">, qty?: number) => void;
  setQty: (menuItemId: string, qty: number) => void;
  removeItem: (menuItemId: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

const STORAGE_KEY = "ssc_cart_v1";

function safeParseCart(raw: string | null): CartState | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw) as CartState;
    if (!data || !Array.isArray(data.items)) return null;
    if (data.orderType !== "dine-in" && data.orderType !== "takeaway") return null;
    return {
      orderType: data.orderType,
      items: data.items
        .filter((i) => i && typeof i.menuItemId === "string")
        .map((i) => ({
          menuItemId: i.menuItemId,
          name: String(i.name ?? ""),
          unitPrice: Number(i.unitPrice ?? 0),
          qty: Math.max(1, Math.min(99, Number(i.qty ?? 1))),
          image: i.image ? String(i.image) : "",
          category: i.category ? String(i.category) : "",
        }))
        .filter((i) => i.name && i.unitPrice > 0),
      notes: String((data as { notes?: string }).notes ?? ""),
    };
  } catch {
    return null;
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, EMPTY_CART);

  useEffect(() => {
    const parsed = safeParseCart(window.localStorage.getItem(STORAGE_KEY));
    if (parsed) dispatch({ type: "hydrate", state: parsed });
  }, []);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const derived = useMemo(() => {
    const itemCount = state.items.reduce((sum, i) => sum + i.qty, 0);
    const subtotal = state.items.reduce((sum, i) => sum + i.qty * i.unitPrice, 0);
    return { itemCount, subtotal };
  }, [state.items]);

  const value: CartContextValue = useMemo(
    () => ({
      state,
      itemCount: derived.itemCount,
      subtotal: derived.subtotal,
      setOrderType: (t) => dispatch({ type: "setOrderType", orderType: t }),
      setNotes: (notes) => dispatch({ type: "setNotes", notes }),
      addItem: (item, qty) => dispatch({ type: "add", item, qty }),
      setQty: (menuItemId, qty) => dispatch({ type: "setQty", menuItemId, qty }),
      removeItem: (menuItemId) => dispatch({ type: "remove", menuItemId }),
      clear: () => dispatch({ type: "clear" }),
    }),
    [state, derived.itemCount, derived.subtotal],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}

