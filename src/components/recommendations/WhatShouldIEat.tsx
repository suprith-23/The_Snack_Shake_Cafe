"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useCart } from "@/components/cart/CartProvider";
import toast from "react-hot-toast";

interface Suggestion {
  _id: string;
  name: string;
  price: number;
  category: string;
  score: number;
}

export function WhatShouldIEat() {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const { state, addItem } = useCart();

  async function getSuggestions() {
    setLoading(true);
    try {
      const res = await fetch("/api/recommendations/what-should-i-eat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          cartItemNames: state.items.map((i) => i.name),
        }),
      });
      const data = await res.json();
      setSuggestions(data.suggestions || []);
    } catch (e) {
      toast.error("Failed to get suggestions");
    } finally {
      setLoading(false);
    }
  }

  function open() {
    setIsOpen(true);
    getSuggestions();
  }

  return (
    <>
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={open}
        className="flex items-center gap-2 rounded-full bg-gradient-to-r from-orange-500 to-pink-500 px-4 py-2 text-sm font-semibold text-white shadow-lg"
      >
        <span>🤔</span>
        <span>What should I eat?</span>
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center">
            <motion.div
              initial={{ opacity: 0, y: 100 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 100 }}
              className="w-full max-w-md"
            >
              <Card className="max-h-[80vh] overflow-y-auto p-5">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <div className="text-lg font-black text-zinc-900">AI Food Suggestions</div>
                    <div className="text-xs text-zinc-500">Based on popular items & time of day</div>
                  </div>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-100"
                  >
                    ✕
                  </button>
                </div>

                {loading ? (
                  <div className="py-8 text-center text-zinc-500">
                    <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-zinc-200 border-t-zinc-900" />
                    Analyzing menu...
                  </div>
                ) : suggestions.length === 0 ? (
                  <div className="py-8 text-center text-zinc-500">
                    No suggestions available right now.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {suggestions.map((item, idx) => (
                      <motion.div
                        key={item._id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white p-3"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-zinc-900">{item.name}</span>
                            {idx === 0 && (
                              <span className="rounded bg-yellow-100 px-1.5 py-0.5 text-xs font-bold text-yellow-700">
                                TOP PICK
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-zinc-500">
                            ₹{item.price} • {item.category}
                          </div>
                        </div>
                        <Button
                          className="px-3 py-1.5 text-xs"
                          onClick={() => {
                            addItem({
                              menuItemId: item._id,
                              name: item.name,
                              unitPrice: item.price,
                              category: item.category,
                            });
                            toast.success(`Added ${item.name}`);
                          }}
                        >
                          Add
                        </Button>
                      </motion.div>
                    ))}
                  </div>
                )}

                <div className="mt-4 text-center">
                  <Button variant="ghost" onClick={() => setIsOpen(false)}>
                    Close
                  </Button>
                </div>
              </Card>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
