"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { MENU_ITEMS } from "@/lib/menuData";

const MOODS = [
  { emoji: "😋", label: "Hungry", desc: "Big appetite" },
  { emoji: "🤤", label: "Craving", desc: "Want something specific" },
  { emoji: "😴", label: "Tired", desc: "Need comfort food" },
  { emoji: "🥳", label: "Celebrating", desc: "Something special" },
  { emoji: "🤒", label: "Light", desc: "Easy on stomach" },
  { emoji: "💪", label: "Energetic", desc: "Protein packed" },
];

const PREFERENCES = [
  { emoji: "🥗", label: "Vegetarian", filter: (item: typeof MENU_ITEMS[0]) => item.isVeg },
  { emoji: "🍖", label: "Non-Veg", filter: (item: typeof MENU_ITEMS[0]) => !item.isVeg },
  { emoji: "🧀", label: "Cheesy", filter: (item: typeof MENU_ITEMS[0]) => item.tags?.includes("Cheesy") },
  { emoji: "🌶️", label: "Spicy", filter: (item: typeof MENU_ITEMS[0]) => item.tags?.some(t => t.toLowerCase().includes("spicy")) },
  { emoji: "🍫", label: "Sweet", filter: (item: typeof MENU_ITEMS[0]) => item.category.includes("Shake") || item.category.includes("Ice") || item.category.includes("Brownie") },
  { emoji: "🥪", label: "Light", filter: (item: typeof MENU_ITEMS[0]) => item.category === "Sandwiches" || item.category === "Momos" },
];

export default function AISuggestionsPage() {
  const [step, setStep] = useState<"mood" | "preference" | "budget" | "results">("mood");
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [selectedPreference, setSelectedPreference] = useState<string | null>(null);
  const [budget, setBudget] = useState<number>(200);
  const [recommendations, setRecommendations] = useState<typeof MENU_ITEMS>([]);
  const [loading, setLoading] = useState(false);

  const getRecommendations = () => {
    setLoading(true);
    setTimeout(() => {
      let filtered = [...MENU_ITEMS];
      const pref = PREFERENCES.find(p => p.label === selectedPreference);
      if (pref) filtered = filtered.filter(pref.filter);
      filtered = filtered.filter(item => {
        const price = item.sizes ? item.sizes[0].price : (item.price || 0);
        return price <= budget;
      });
      filtered.sort((a, b) => {
        if (a.isBestSeller && !b.isBestSeller) return -1;
        return Math.random() - 0.5;
      });
      setRecommendations(filtered.slice(0, 6));
      setLoading(false);
      setStep("results");
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] relative overflow-hidden">
      <header className="relative z-10 border-b border-[#2a2a2a] bg-[#0a0a0a]/80 backdrop-blur">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/">
            <h1 className="text-2xl font-black"><span className="text-orange-500">SNACK</span><span className="text-white">SHAKES</span></h1>
          </Link>
          <Link href="/menu">
            <button className="bg-[#1a1a1a] text-orange-400 font-bold px-4 py-2 rounded-lg border border-orange-500/30">Menu</button>
          </Link>
        </div>
      </header>

      <main className="relative z-10 max-w-4xl mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-black text-white mb-4"><span className="text-orange-500">AI</span> Suggestions</h2>
          <p className="text-gray-400 text-lg">Let our AI recommend the perfect meal based on your mood!</p>
        </div>

        <div className="flex justify-center gap-2 mb-12">
          {["mood", "preference", "budget", "results"].map((s, i) => (
            <div key={s} className="flex items-center">
              <div className={`w-3 h-3 rounded-full ${step === s ? "bg-orange-500" : ["mood", "preference", "budget", "results"].indexOf(step) > i ? "bg-green-500" : "bg-[#2a2a2a]"}`} />
              {i < 3 && <div className={`w-8 h-0.5 ${["mood", "preference", "budget", "results"].indexOf(step) > i ? "bg-green-500" : "bg-[#2a2a2a]"}`} />}
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {step === "mood" && (
            <motion.div key="mood" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="text-center">
              <h3 className="text-2xl font-bold text-white mb-8">How are you feeling?</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {MOODS.map((mood) => (
                  <motion.button key={mood.label} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => { setSelectedMood(mood.label); setStep("preference"); }} className="p-6 rounded-2xl border-2 bg-gradient-to-br from-[#1a1a1a] to-[#0a0a0a] border-[#2a2a2a] hover:border-orange-500/50">
                    <div className="text-4xl mb-2">{mood.emoji}</div>
                    <p className="font-bold text-white">{mood.label}</p>
                    <p className="text-sm text-gray-400">{mood.desc}</p>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {step === "preference" && (
            <motion.div key="preference" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="text-center">
              <h3 className="text-2xl font-bold text-white mb-8">What type of food?</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {PREFERENCES.map((pref) => (
                  <motion.button key={pref.label} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => { setSelectedPreference(pref.label); setStep("budget"); }} className="p-6 rounded-2xl border-2 bg-gradient-to-br from-[#1a1a1a] to-[#0a0a0a] border-[#2a2a2a] hover:border-orange-500/50">
                    <div className="text-4xl mb-2">{pref.emoji}</div>
                    <p className="font-bold text-white">{pref.label}</p>
                  </motion.button>
                ))}
              </div>
              <button onClick={() => setStep("mood")} className="mt-8 text-gray-400 hover:text-white">Back</button>
            </motion.div>
          )}

          {step === "budget" && (
            <motion.div key="budget" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="text-center">
              <h3 className="text-2xl font-bold text-white mb-8">Your budget?</h3>
              <div className="bg-gradient-to-br from-[#1a1a1a] to-[#0a0a0a] border border-[#2a2a2a] rounded-2xl p-8 mb-8">
                <div className="text-6xl font-black text-orange-500 mb-4">₹{budget}</div>
                <input type="range" min="50" max="500" step="10" value={budget} onChange={(e) => setBudget(Number(e.target.value))} className="w-full h-2 bg-[#2a2a2a] rounded-lg accent-orange-500" />
                <div className="flex justify-between text-gray-500 text-sm mt-2"><span>₹50</span><span>₹500</span></div>
              </div>
              <div className="flex gap-4 justify-center">
                <button onClick={() => setStep("preference")} className="px-6 py-3 rounded-xl bg-[#1a1a1a] text-gray-400 font-bold">Back</button>
                <button onClick={getRecommendations} disabled={loading} className="px-8 py-3 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold">
                  {loading ? "Analyzing..." : "Get Recommendations"}
                </button>
              </div>
            </motion.div>
          )}

          {step === "results" && (
            <motion.div key="results" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-white mb-2">AI Recommendations for {selectedMood} + {selectedPreference}</h3>
                <p className="text-gray-400">Budget: ₹{budget}</p>
              </div>
              {recommendations.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-400">No items match. Try adjusting your budget!</p>
                  <button onClick={() => setStep("budget")} className="mt-4 text-orange-400 font-bold">Adjust Budget</button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                  {recommendations.map((item, index) => {
                    const price = item.sizes ? item.sizes[0].price : (item.price || 0);
                    return (
                      <motion.div key={item.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }} className="bg-gradient-to-br from-[#1a1a1a] to-[#0a0a0a] border border-[#2a2a2a] rounded-xl p-4 flex gap-4">
                        <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-orange-900/30 to-black flex items-center justify-center text-3xl shrink-0">{item.isVeg ? "🥗" : "🍖"}</div>
                        <div className="flex-1">
                          <h4 className="text-white font-bold">{item.name}</h4>
                          <p className="text-gray-400 text-sm">{item.description}</p>
                          <div className="flex items-center justify-between mt-2">
                            <span className="text-orange-400 font-black text-xl">₹{price}</span>
                            <Link href="/menu">
                              <button onClick={() => toast.success("Added to cart!")} className="bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold px-4 py-2 rounded-lg text-sm">Add</button>
                            </Link>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
              <div className="text-center">
                <button onClick={() => { setStep("mood"); setSelectedMood(null); setSelectedPreference(null); }} className="text-orange-400 font-bold hover:underline">Start Over</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
