"use client";

import Link from "next/link";
import { useMemo, useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import toast from "react-hot-toast";
import { CATEGORIES, MENU_ITEMS, type MenuCategory } from "@/lib/menuData";
import { useCart } from "@/components/cart/CartProvider";

const CATEGORY_ICONS: Record<string, string> = {
  "All": "🔥",
  "Burgers": "🍔",
  "Sandwiches": "🥪",
  "Fries Loaded": "🍟",
  "Shakes Drinks": "🥤",
  "Momos": "🥟",
  "Rolls": "🌯",
  "Maggi Starters": "🍜",
  "Starters": "🍗",
  "Ice Cream": "🍦",
  "Brownie Shakes": "🍫",
  "Sundaes Desserts": "🍨",
  "Mojito Boba": "🧋",
};

function formatPrice(n: number) {
  return `₹${n}`;
}

// ============================================
// SMOKE EFFECTS
// ============================================

function ClickSmokeBurst({ x, y, onComplete }: { x: number; y: number; onComplete: () => void }) {
  return (
    <motion.div
      className="fixed pointer-events-none z-50"
      style={{ left: x, top: y }}
      initial={{ scale: 0, opacity: 1 }}
      animate={{ scale: 3, opacity: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      onAnimationComplete={onComplete}
    >
      {[...Array(6)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-8 h-8 rounded-full bg-gradient-to-t from-orange-500/60 to-transparent blur-md"
          style={{ left: 0, top: 0 }}
          initial={{ x: 0, y: 0, opacity: 1 }}
          animate={{
            x: Math.cos((i * 60 * Math.PI) / 180) * 50,
            y: Math.sin((i * 60 * Math.PI) / 180) * 50,
            opacity: 0,
          }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        />
      ))}
    </motion.div>
  );
}

function SmokeButton({ children, onClick, className }: { children: React.ReactNode; onClick?: () => void; className?: string }) {
  const [bursts, setBursts] = useState<{ id: number; x: number; y: number }[]>([]);
  const [nextId, setNextId] = useState(0);

  const handleClick = (e: React.MouseEvent) => {
    const x = e.clientX;
    const y = e.clientY;
    const id = nextId;
    setNextId(nextId + 1);
    setBursts(prev => [...prev, { id, x, y }]);
    onClick?.();
  };

  const removeBurst = (id: number) => {
    setBursts(prev => prev.filter(b => b.id !== id));
  };

  return (
    <>
      {bursts.map(burst => (
        <ClickSmokeBurst key={burst.id} x={burst.x} y={burst.y} onComplete={() => removeBurst(burst.id)} />
      ))}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={handleClick}
        className={className}
      >
        {children}
      </motion.button>
    </>
  );
}

// ============================================
// MENU ITEM CARD
// ============================================

function MenuItemCard({ item, index }: { item: typeof MENU_ITEMS[0]; index: number }) {
  const { addItem, state, setQty } = useCart();
  const price = item.sizes ? item.sizes[0].price : (item.price || 0);
  const line = state.items.find((i) => i.menuItemId === item.id);
  const qty = line?.qty ?? 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="group relative bg-gradient-to-br from-[#1a1a1a] to-[#0a0a0a] border border-[#2a2a2a] rounded-xl overflow-hidden hover:border-orange-500/50 transition-all duration-300 hover:shadow-[0_0_30px_rgba(255,102,0,0.2)]"
    >
      <div className="flex p-4 gap-4">
        {/* Image placeholder */}
        <div className="relative w-28 h-28 shrink-0 rounded-xl bg-gradient-to-br from-orange-900/30 to-black overflow-hidden">
          <img 
            src={item.image || `/images/menu/${item.name.toLowerCase().replace(/[^a-z0-9]/g, '_')}.jpg`} 
            alt={item.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 opacity-90"
          />
          <div className={`absolute top-2 left-2 w-3 h-3 rounded-sm border ${item.isVeg ? "border-green-500 bg-green-500" : "border-red-500 bg-red-500"}`}>
            <div className="w-full h-full rounded-full bg-white" />
          </div>
          {item.isBestSeller && (
            <div className="absolute bottom-2 right-2 text-[10px] bg-gradient-to-r from-orange-500 to-yellow-500 text-black font-bold px-2 py-0.5 rounded">
              🔥
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-white font-bold text-base mb-1 line-clamp-1">{item.name}</h3>
            <span className="text-orange-400 font-black text-lg shrink-0">{formatPrice(price)}</span>
          </div>
          <p className="text-gray-500 text-xs mb-3 line-clamp-2">{item.description}</p>

          {qty === 0 ? (
            <SmokeButton
              className="w-full bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold py-2.5 rounded-lg text-sm hover:from-orange-400 hover:to-orange-500 transition-all shadow-lg shadow-orange-500/20"
              onClick={() => addItem({
                menuItemId: item.id,
                name: item.name,
                unitPrice: price,
                category: item.category,
              })}
            >
              ADD TO CART
            </SmokeButton>
          ) : (
            <div className="flex items-center justify-between bg-[#2a2a2a] rounded-lg p-1.5">
              <button
                onClick={() => setQty(item.id, qty - 1)}
                className="w-9 h-9 rounded-lg bg-[#1a1a1a] text-white font-bold flex items-center justify-center hover:bg-orange-500 transition-colors"
              >
                −
              </button>
              <span className="text-white font-bold text-lg w-8 text-center">{qty}</span>
              <button
                onClick={() => setQty(item.id, qty + 1)}
                className="w-9 h-9 rounded-lg bg-[#1a1a1a] text-white font-bold flex items-center justify-center hover:bg-orange-500 transition-colors"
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

// ============================================
// SIDEBAR CATEGORY
// ============================================

function SidebarCategory({ name, count, active, onClick }: { name: string; count: number; active: boolean; onClick: () => void }) {
  return (
    <motion.button
      whileHover={{ x: 5 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`w-full flex items-center justify-between p-4 rounded-xl transition-all mb-2 ${
        active
          ? "bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-500/30"
          : "bg-[#1a1a1a] text-gray-400 border border-[#2a2a2a] hover:border-orange-500/30 hover:bg-[#222]"
      }`}
    >
      <div className="flex items-center gap-3">
        <span className="text-xl">{CATEGORY_ICONS[name] || "🍽️"}</span>
        <span className={`font-bold text-sm ${active ? "text-white" : ""}`}>{name}</span>
      </div>
      <span className={`text-xs px-2 py-1 rounded-full ${active ? "bg-white/20" : "bg-[#2a2a2a]"}`}>
        {count}
      </span>
    </motion.button>
  );
}

// ============================================
// CART DRAWER
// ============================================

function CartDrawer({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { state, subtotal, setQty, removeItem } = useCart();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40"
          />
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-full max-w-md bg-[#0a0a0a] border-l border-[#2a2a2a] z-50 flex flex-col"
          >
            <div className="flex items-center justify-between p-5 border-b border-[#2a2a2a]">
              <h2 className="text-2xl font-black text-white flex items-center gap-2">
                <span>🛒</span> Your Cart
              </h2>
              <button onClick={onClose} className="text-gray-400 hover:text-white text-3xl">×</button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {state.items.length === 0 ? (
                <div className="text-center py-16 text-gray-500">
                  <div className="text-7xl mb-4">🛒</div>
                  <p className="text-lg">Your cart is empty</p>
                  <p className="text-sm">Add some delicious items!</p>
                </div>
              ) : (
                state.items.map((item) => (
                  <div key={item.menuItemId} className="bg-gradient-to-br from-[#1a1a1a] to-[#0a0a0a] border border-[#2a2a2a] rounded-xl p-4 flex items-center gap-4">
                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-orange-900/30 to-black flex items-center justify-center text-2xl shrink-0">
                      🍽️
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-white font-bold text-sm truncate">{item.name}</h4>
                      <p className="text-orange-400 font-black">₹{item.unitPrice * item.qty}</p>
                    </div>
                    <div className="flex items-center gap-2 bg-[#2a2a2a] rounded-lg p-1">
                      <button
                        onClick={() => setQty(item.menuItemId, item.qty - 1)}
                        className="w-8 h-8 rounded bg-[#1a1a1a] text-white font-bold flex items-center justify-center hover:bg-orange-500 transition-colors"
                      >
                        −
                      </button>
                      <span className="text-white font-bold w-6 text-center">{item.qty}</span>
                      <button
                        onClick={() => setQty(item.menuItemId, item.qty + 1)}
                        className="w-8 h-8 rounded bg-[#1a1a1a] text-white font-bold flex items-center justify-center hover:bg-orange-500 transition-colors"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {state.items.length > 0 && (
              <div className="p-5 border-t border-[#2a2a2a] space-y-4 bg-[#0a0a0a]">
                <div className="flex justify-between items-center text-white">
                  <span className="text-gray-400">Subtotal ({state.items.reduce((a, b) => a + b.qty, 0)} items)</span>
                  <span className="font-black text-2xl text-orange-400">{formatPrice(subtotal)}</span>
                </div>
                <Link href="/checkout" onClick={onClose}>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full bg-gradient-to-r from-orange-500 to-orange-600 text-white font-black py-4 rounded-xl text-lg hover:from-orange-400 hover:to-orange-500 transition-all shadow-lg shadow-orange-500/30"
                  >
                    Proceed to Checkout →
                  </motion.button>
                </Link>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ============================================
// MOBILE CATEGORY SHEET
// ============================================

function MobileCategorySheet({ isOpen, onClose, categories, activeCategory, onSelect, counts }: {
  isOpen: boolean;
  onClose: () => void;
  categories: string[];
  activeCategory: string;
  onSelect: (cat: string) => void;
  counts: Record<string, number>;
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 md:hidden"
          />
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed bottom-0 left-0 right-0 max-h-[70vh] bg-[#0a0a0a] border-t border-[#2a2a2a] rounded-t-3xl z-50 md:hidden overflow-hidden flex flex-col"
          >
            <div className="flex items-center justify-between p-5 border-b border-[#2a2a2a]">
              <h3 className="text-lg font-black text-white">Categories</h3>
              <button onClick={onClose} className="text-gray-400 hover:text-white text-2xl">×</button>
            </div>
            <div className="overflow-y-auto p-4 space-y-2">
              {["All", ...categories].map((cat) => (
                <button
                  key={cat}
                  onClick={() => { onSelect(cat); onClose(); }}
                  className={`w-full flex items-center justify-between p-4 rounded-xl transition-all ${
                    activeCategory === cat
                      ? "bg-gradient-to-r from-orange-500 to-orange-600 text-white"
                      : "bg-[#1a1a1a] text-gray-400 border border-[#2a2a2a]"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{CATEGORY_ICONS[cat] || "🍽️"}</span>
                    <span className="font-bold">{cat}</span>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full ${activeCategory === cat ? "bg-white/20" : "bg-[#2a2a2a]"}`}>
                    {counts[cat] || 0}
                  </span>
                </button>
              ))}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ============================================
// MAIN COMPONENT
// ============================================

function MenuContent() {
  const { state, itemCount, subtotal, setOrderType } = useCart();
  const searchParams = useSearchParams();
  const [category, setCategory] = useState<MenuCategory | "All">("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileCategoryOpen, setMobileCategoryOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const table = searchParams.get("table");
    if (table) {
      sessionStorage.setItem("ssc_table", table);
      setOrderType("dine-in");
      toast.success(`Welcome! You are ordering for Table ${table}`, {
        icon: "🍽️",
        duration: 4000
      });
    }
  }, [searchParams, setOrderType]);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: MENU_ITEMS.length };
    CATEGORIES.forEach(cat => {
      counts[cat] = MENU_ITEMS.filter(item => item.category === cat).length;
    });
    return counts;
  }, []);

  const filteredItems = useMemo(() => {
    return MENU_ITEMS.filter((item) => {
      const matchesCategory = category === "All" || item.category === category;
      const matchesSearch = !searchQuery ||
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesCategory && matchesSearch;
    });
  }, [category, searchQuery]);

  return (
    <div className="min-h-screen bg-[#0a0a0a] pb-24">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-[#0a0a0a]/95 backdrop-blur-xl border-b border-[#2a2a2a]">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <Link href="/" className="flex items-center gap-2">
              <img src="/logo.jpeg" alt="SSC Logo" className="h-10 w-10 object-cover rounded-lg" />
              <h1 className="text-xl font-black">
                <span className="text-orange-500">SNACK</span>
                <span className="text-white">SHAKES</span>
              </h1>
            </Link>
            <div className="flex items-center gap-3">
              <Link href="/combo">
                <button className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1a1a1a] text-orange-400 font-bold text-sm border border-orange-500/30 hover:border-orange-500 transition-all">
                  <span>🎯</span> Combo
                </button>
              </Link>
              <button
                onClick={() => setCartOpen(true)}
                className="relative p-3 rounded-xl bg-gradient-to-br from-[#1a1a1a] to-[#0a0a0a] border border-[#2a2a2a] hover:border-orange-500 transition-all"
              >
                <span className="text-2xl">🛒</span>
                {itemCount > 0 && (
                  <span className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-r from-orange-500 to-orange-600 text-black text-xs font-black rounded-full flex items-center justify-center">
                    {itemCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Search */}
          <div className="relative mb-4">
            <input
              type="text"
              placeholder="Search burgers, shakes, momos..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-gradient-to-br from-[#1a1a1a] to-[#0a0a0a] border border-[#2a2a2a] rounded-xl px-5 py-4 text-white placeholder-gray-500 focus:border-orange-500 focus:outline-none transition-all text-base"
            />
            <span className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-500 text-xl">🔍</span>
          </div>

          {/* Order Type Toggle */}
          <div className="flex gap-3">
            {["dine-in", "takeaway"].map((type) => (
              <button
                key={type}
                onClick={() => setOrderType(type as "dine-in" | "takeaway")}
                className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all ${
                  state.orderType === type
                    ? "bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-500/30"
                    : "bg-[#1a1a1a] text-gray-400 border border-[#2a2a2a]"
                }`}
              >
                {type === "dine-in" ? "🍽️ Dine In" : "🥡 Takeaway"}
              </button>
            ))}
          </div>

          {/* Mobile Category Toggle */}
          <button
            onClick={() => setMobileCategoryOpen(true)}
            className="md:hidden w-full mt-4 py-3 rounded-xl bg-gradient-to-r from-[#1a1a1a] to-[#222] border border-[#2a2a2a] text-gray-300 font-bold flex items-center justify-center gap-2"
          >
            <span>{CATEGORY_ICONS[category] || "🔥"}</span>
            <span>{category}</span>
            <span className="ml-auto text-xs bg-[#2a2a2a] px-2 py-1 rounded-full">
              {filteredItems.length}
            </span>
          </button>
        </div>
      </header>

      {/* Main Content with Sidebar */}
      <div className="max-w-7xl mx-auto flex gap-6 px-4 py-6">
        {/* Sidebar - Desktop Only */}
        <aside className="hidden md:block w-64 shrink-0">
          <div className="sticky top-28">
            <h3 className="text-lg font-black text-white mb-4 flex items-center gap-2">
              <span className="text-orange-500">📂</span> Categories
            </h3>
            <div className="space-y-1 max-h-[calc(100vh-200px)] overflow-y-auto pr-2 scrollbar-hide">
              <SidebarCategory
                name="All"
                count={categoryCounts["All"]}
                active={category === "All"}
                onClick={() => setCategory("All")}
              />
              {CATEGORIES.map((cat) => (
                <SidebarCategory
                  key={cat}
                  name={cat}
                  count={categoryCounts[cat]}
                  active={category === cat}
                  onClick={() => setCategory(cat)}
                />
              ))}
            </div>

            {/* Quick Links */}
            <div className="mt-6 p-4 bg-gradient-to-br from-[#1a1a1a] to-[#0a0a0a] border border-[#2a2a2a] rounded-xl">
              <h4 className="text-sm font-bold text-gray-400 mb-3">Quick Links</h4>
              <div className="space-y-2">
                <Link href="/combo" className="flex items-center gap-2 text-sm text-orange-400 hover:text-orange-300 transition-colors">
                  <span>🎯</span> Build Combo
                </Link>
                <Link href="/spin" className="flex items-center gap-2 text-sm text-orange-400 hover:text-orange-300 transition-colors">
                  <span>🎡</span> Spin & Win
                </Link>
                <Link href="/ai-suggest" className="flex items-center gap-2 text-sm text-orange-400 hover:text-orange-300 transition-colors">
                  <span>🤖</span> AI Suggest
                </Link>
                <Link href="/rewards" className="flex items-center gap-2 text-sm text-orange-400 hover:text-orange-300 transition-colors">
                  <span>🎁</span> Rewards
                </Link>
              </div>
            </div>
          </div>
        </aside>

        {/* Menu Grid */}
        <main className="flex-1">
          <div className="flex items-center justify-between mb-4">
            <span className="text-gray-400 text-sm">
              {filteredItems.length} items found
            </span>
            {category !== "All" && (
              <button
                onClick={() => setCategory("All")}
                className="text-orange-400 text-sm font-bold hover:underline"
              >
                Clear filter
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredItems.map((item, index) => (
              <MenuItemCard key={item.id} item={item} index={index} />
            ))}
          </div>

          {filteredItems.length === 0 && (
            <div className="text-center py-16">
              <div className="text-6xl mb-4">🔍</div>
              <p className="text-gray-400 text-lg">No items found</p>
              <button
                onClick={() => { setCategory("All"); setSearchQuery(""); }}
                className="text-orange-400 font-bold mt-4 hover:underline"
              >
                Clear all filters
              </button>
            </div>
          )}
        </main>
      </div>

      {/* Cart Drawer */}
      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />

      {/* Mobile Category Sheet */}
      <MobileCategorySheet
        isOpen={mobileCategoryOpen}
        onClose={() => setMobileCategoryOpen(false)}
        categories={CATEGORIES}
        activeCategory={category}
        onSelect={(cat) => setCategory(cat as MenuCategory | "All")}
        counts={categoryCounts}
      />

      {/* Bottom Bar */}
      <AnimatePresence>
        {itemCount > 0 && (
          <motion.div
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            exit={{ y: 100 }}
            className="fixed bottom-0 left-0 right-0 bg-gradient-to-r from-[#1a1a1a] to-[#0a0a0a] border-t border-[#2a2a2a] p-4 z-30"
          >
            <div className="max-w-7xl mx-auto flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">{itemCount} items</p>
                <p className="font-black text-2xl text-orange-400">{formatPrice(subtotal)}</p>
              </div>
              <button
                onClick={() => setCartOpen(true)}
                className="bg-gradient-to-r from-orange-500 to-orange-600 text-white font-black px-8 py-4 rounded-xl hover:from-orange-400 hover:to-orange-500 transition-all shadow-lg shadow-orange-500/30"
              >
                View Cart
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function MenuClient() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center text-orange-500">Loading Menu...</div>}>
      <MenuContent />
    </Suspense>
  );
}
