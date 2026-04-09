"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { useCart } from "@/components/cart/CartProvider";
import toast from "react-hot-toast";

interface FBTItem {
  name: string;
  freq: number;
}

interface FrequentlyBoughtTogetherProps {
  cartItemNames: string[];
}

export function FrequentlyBoughtTogether({ cartItemNames }: FrequentlyBoughtTogetherProps) {
  const [suggestions, setSuggestions] = useState<FBTItem[]>([]);
  const [loading, setLoading] = useState(false);
  const { addItem } = useCart();
  const [menuItems, setMenuItems] = useState<Map<string, { _id: string; price: number; category: string }>>(new Map());

  useEffect(() => {
    if (cartItemNames.length === 0) {
      setSuggestions([]);
      return;
    }

    async function fetchFBT() {
      setLoading(true);
      try {
        const [fbtRes, menuRes] = await Promise.all([
          fetch("/api/recommendations/fbt", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ cartItemNames }),
          }),
          fetch("/api/menu-items"),
        ]);
        
        const fbtData = await fbtRes.json();
        const menuData = await menuRes.json();
        
        // Build menu items map for quick lookup
        const itemsMap = new Map();
        menuData.items?.forEach((item: { name: string; _id: string; price: number; category: string }) => {
          itemsMap.set(item.name.toLowerCase(), item);
        });
        setMenuItems(itemsMap);
        
        setSuggestions(fbtData.items?.slice(0, 3) || []);
      } catch (e) {
        console.error("FBT fetch failed");
      } finally {
        setLoading(false);
      }
    }

    fetchFBT();
  }, [cartItemNames.join(",")]);

  if (suggestions.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-zinc-200 bg-gradient-to-r from-zinc-50 to-white p-4"
    >
      <div className="mb-3 flex items-center gap-2">
        <span className="text-lg">💡</span>
        <span className="text-sm font-bold text-zinc-900">Frequently bought together</span>
      </div>
      
      <div className="space-y-2">
        {suggestions.map((item) => {
          const menuItem = menuItems.get(item.name.toLowerCase());
          return (
            <div
              key={item.name}
              className="flex items-center justify-between rounded-lg bg-white p-2 shadow-sm"
            >
              <div>
                <div className="text-sm font-semibold text-zinc-900">{item.name}</div>
                <div className="text-xs text-zinc-500">
                  {menuItem ? `₹${menuItem.price}` : "Popular choice"}
                </div>
              </div>
              {menuItem && (
                <Button
                  className="px-3 py-1.5 text-xs"
                  onClick={() => {
                    addItem({
                      menuItemId: menuItem._id,
                      name: item.name,
                      unitPrice: menuItem.price,
                      category: menuItem.category,
                    });
                    toast.success(`Added ${item.name}`);
                  }}
                >
                  Add
                </Button>
              )}
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
