"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { MENU_ITEMS, CATEGORIES } from "@/lib/menuData";
import { useCart } from "@/components/cart/CartProvider";

const CATEGORY_ORDER = ["Burgers", "Sandwiches", "Fries Loaded", "Starters", "Momos", "Shakes Drinks", "Ice Cream"];

export default function ComboBuilderPage() {
  const { addItem } = useCart();
  const [selectedItems, setSelectedItems] = useState<Record<string, typeof MENU_ITEMS[0] | null>>({
    main: null,
    side: null,
    drink: null,
    dessert: null,
  });
  const [currentStep, setCurrentStep] = useState(0);
  const [comboSaved, setComboSaved] = useState(false);

  const steps = [
    { key: "main", label: "Choose Main", categories: ["Burgers", "Sandwiches", "Rolls"], icon: "🍔" },
    { key: "side", label: "Choose Side", categories: ["Fries Loaded", "Starters", "Momos"], icon: "🍟" },
    { key: "drink", label: "Choose Drink", categories: ["Shakes Drinks", "Mojito Boba"], icon: "🥤" },
    { key: "dessert", label: "Choose Dessert", categories: ["Ice Cream", "Brownie Shakes", "Sundaes Desserts"], icon: "🍦" },
  ];

  const getItemsForStep = (stepIndex: number) => {
    const step = steps[stepIndex];
    return MENU_ITEMS.filter(item => step.categories.includes(item.category));
  };

  const calculateTotal = () => {
    let total = 0;
    Object.values(selectedItems).forEach(item => {
      if (item) {
        total += item.sizes ? item.sizes[0].price : (item.price || 0);
      }
    });
    return total;
  };

  const calculateDiscount = () => {
    const total = calculateTotal();
    const selectedCount = Object.values(selectedItems).filter(Boolean).length;
    if (selectedCount === 4) return Math.round(total * 0.2); // 20% off for full combo
    if (selectedCount >= 2) return Math.round(total * 0.1); // 10% off for 2+ items
    return 0;
  };

  const addComboToCart = () => {
    const selected = Object.entries(selectedItems).filter(([_, item]) => item !== null);
    if (selected.length < 2) {
      toast.error("Select at least 2 items for a combo!");
      return;
    }

    const discount = calculateDiscount();
    const total = calculateTotal() - discount;
    const itemNames = selected.map(([_, item]) => item!.name).join(" + ");

    addItem({
      menuItemId: `combo-${Date.now()}`,
      name: `Custom Combo (${selected.length} items)`,
      unitPrice: total,
      category: "Combos",
    });

    toast.success(`Combo added! You saved ₹${discount}!`);
    setComboSaved(true);
  };

  const currentStepData = steps[currentStep];
  const currentItems = getItemsForStep(currentStep);

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <header className="sticky top-0 z-30 border-b border-[#2a2a2a] bg-[#0a0a0a]/95 backdrop-blur">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/">
            <h1 className="text-2xl font-black"><span className="text-orange-500">SNACK</span><span className="text-white">SHAKES</span></h1>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/menu">
              <button className="bg-[#1a1a1a] text-orange-400 font-bold px-4 py-2 rounded-lg border border-orange-500/30">Menu</button>
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h2 className="text-4xl md:text-5xl font-black text-white mb-2"><span className="text-orange-500">Build</span> Your Combo</h2>
          <p className="text-gray-400">Mix & match your favorites and save up to 20%!</p>
        </div>

        {/* Progress Steps */}
        <div className="flex justify-center gap-2 mb-8">
          {steps.map((step, i) => (
            <div key={step.key} className="flex items-center">
              <motion.button
                whileHover={{ scale: 1.1 }}
                onClick={() => setCurrentStep(i)}
                className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl transition-all ${
                  i === currentStep ? "bg-gradient-to-r from-orange-500 to-orange-600 text-white" : 
                  selectedItems[step.key as keyof typeof selectedItems] ? "bg-green-500/20 text-green-400 border border-green-500/50" : "bg-[#1a1a1a] text-gray-500 border border-[#2a2a2a]"
                }`}
              >
                {selectedItems[step.key as keyof typeof selectedItems] ? "✓" : step.icon}
              </motion.button>
              {i < steps.length - 1 && <div className={`w-8 h-1 mx-2 rounded ${i < currentStep ? "bg-orange-500" : "bg-[#2a2a2a]"}`} />}
            </div>
          ))}
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Item Selection */}
          <div className="md:col-span-2">
            <div className="bg-gradient-to-br from-[#1a1a1a] to-[#0a0a0a] border border-[#2a2a2a] rounded-2xl p-6">
              <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <span>{currentStepData.icon}</span> {currentStepData.label}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {currentItems.map((item) => {
                  const price = item.sizes ? item.sizes[0].price : (item.price || 0);
                  const isSelected = selectedItems[currentStepData.key as keyof typeof selectedItems]?.id === item.id;
                  return (
                    <motion.button
                      key={item.id}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setSelectedItems(prev => ({ ...prev, [currentStepData.key]: isSelected ? null : item }))}
                      className={`p-4 rounded-xl border-2 text-left transition-all ${
                        isSelected ? "border-orange-500 bg-orange-500/10" : "border-[#2a2a2a] bg-[#1a1a1a] hover:border-orange-500/30"
                      }`}
                    >
                      <div className="flex gap-3">
                        <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-orange-900/30 to-black flex items-center justify-center text-2xl shrink-0">
                          {item.isVeg ? "🥗" : "🍖"}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-white font-bold text-sm truncate">{item.name}</h4>
                          <p className="text-orange-400 font-black">₹{price}</p>
                          {isSelected && <span className="text-xs text-orange-400">✓ Selected</span>}
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
              <div className="flex justify-between mt-6">
                <button
                  onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
                  disabled={currentStep === 0}
                  className="px-6 py-3 rounded-xl bg-[#1a1a1a] text-gray-400 font-bold disabled:opacity-50"
                >
                  Previous
                </button>
                <button
                  onClick={() => setCurrentStep(Math.min(steps.length - 1, currentStep + 1))}
                  disabled={currentStep === steps.length - 1}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          </div>

          {/* Combo Summary */}
          <div className="md:col-span-1">
            <div className="sticky top-24 bg-gradient-to-br from-[#1a1a1a] to-[#0a0a0a] border border-[#2a2a2a] rounded-2xl p-6">
              <h3 className="text-xl font-bold text-white mb-4">Your Combo</h3>
              <div className="space-y-3 mb-6">
                {steps.map((step) => {
                  const item = selectedItems[step.key as keyof typeof selectedItems];
                  return (
                    <div key={step.key} className="flex items-center gap-3 p-3 rounded-lg bg-[#1a1a1a]">
                      <span className="text-xl">{step.icon}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-gray-500">{step.label}</p>
                        <p className="text-sm text-white font-bold truncate">{item ? item.name : "Not selected"}</p>
                      </div>
                      {item && <span className="text-orange-400 font-bold text-sm">₹{item.sizes ? item.sizes[0].price : (item.price || 0)}</span>}
                    </div>
                  );
                })}
              </div>

              <div className="border-t border-[#2a2a2a] pt-4 space-y-2">
                <div className="flex justify-between text-gray-400">
                  <span>Subtotal</span>
                  <span>₹{calculateTotal()}</span>
                </div>
                {calculateDiscount() > 0 && (
                  <div className="flex justify-between text-green-400">
                    <span>Combo Discount</span>
                    <span>-₹{calculateDiscount()}</span>
                  </div>
                )}
                <div className="flex justify-between text-white text-xl font-black">
                  <span>Total</span>
                  <span className="text-orange-400">₹{calculateTotal() - calculateDiscount()}</span>
                </div>
              </div>

              <button
                onClick={addComboToCart}
                disabled={Object.values(selectedItems).filter(Boolean).length < 2}
                className="w-full mt-6 py-4 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 text-white font-black disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {Object.values(selectedItems).filter(Boolean).length < 2 ? "Select at least 2 items" : `Add Combo to Cart - Save ₹${calculateDiscount()}`}
              </button>

              {comboSaved && (
                <div className="mt-4 p-3 bg-green-500/20 border border-green-500/50 rounded-lg text-center">
                  <p className="text-green-400 text-sm">✓ Combo added to cart!</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
