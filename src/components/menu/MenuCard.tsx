"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import type { MenuItemView } from "@/components/menu/menuTypes";
import { useCart } from "@/components/cart/CartProvider";

function formatPrice(n: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(n);
}

export function MenuCard({ item }: { item: MenuItemView }) {
  const { state, addItem, setQty } = useCart();
  const line = state.items.find((i) => i.menuItemId === item._id);
  const qty = line?.qty ?? 0;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex gap-3 rounded-2xl border border-zinc-200 bg-white p-3 shadow-sm"
    >
      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-zinc-100">
        {item.image ? (
          <Image src={item.image} alt={item.name} fill className="object-cover" sizes="80px" />
        ) : (
          <div className="grid h-full w-full place-items-center text-xs font-semibold text-zinc-500">
            No image
          </div>
        )}
      </div>
      <div className="flex min-w-0 flex-1 items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold text-zinc-900">{item.name}</div>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <span className="text-sm font-bold text-zinc-900">{formatPrice(item.price)}</span>
            {item.isBestSeller ? (
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900">
                Best Seller
              </span>
            ) : null}
            {item.isRecommended ? (
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-900">
                Recommended
              </span>
            ) : null}
            {(item.tags ?? []).slice(0, 2).map((t) => (
              <span
                key={t}
                className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-700"
              >
                {t}
              </span>
            ))}
          </div>
          <div className="mt-1 text-xs text-zinc-500">{item.category}</div>
        </div>

        <div className="shrink-0">
          {qty === 0 ? (
            <Button
              onClick={() =>
                addItem(
                  {
                    menuItemId: item._id,
                    name: item.name,
                    unitPrice: item.price,
                    image: item.image || "",
                    category: item.category,
                  },
                  1,
                )
              }
              className="h-9 px-3"
            >
              Add
            </Button>
          ) : (
            <div className="inline-flex items-center gap-2 rounded-xl bg-zinc-100 p-1">
              <button
                className="h-8 w-8 rounded-lg bg-white text-sm font-black text-zinc-900 shadow-sm"
                onClick={() => setQty(item._id, qty - 1)}
                aria-label="Decrease quantity"
              >
                −
              </button>
              <div className="w-6 text-center text-sm font-bold text-zinc-900">{qty}</div>
              <button
                className="h-8 w-8 rounded-lg bg-white text-sm font-black text-zinc-900 shadow-sm"
                onClick={() => setQty(item._id, qty + 1)}
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

