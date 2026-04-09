"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { MENU_ITEMS, getBestSellers, type MenuCategory, CATEGORIES } from "@/lib/menuData";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

// ============================================
// SMOKE EFFECTS COMPONENTS
// ============================================

function seededRandom(seed: number) {
  const x = Math.sin(seed * 9999) * 10000;
  return x - Math.floor(x);
}

// Smoke particle component
function SmokeParticle({ delay, x, seed }: { delay: number; x: string; seed: number }) {
  const width = 50 + seededRandom(seed) * 100;
  const height = 50 + seededRandom(seed + 1) * 100;
  const driftA = seededRandom(seed + 2) * 50 - 25;
  const driftB = seededRandom(seed + 3) * 100 - 50;

  return (
    <motion.div
      className="absolute rounded-full bg-gradient-to-t from-orange-600/20 via-orange-400/10 to-transparent blur-xl pointer-events-none"
      style={{
        width,
        height,
        left: x,
        bottom: -50,
      }}
      initial={{ opacity: 0, y: 0, scale: 0.5 }}
      animate={{
        opacity: [0, 0.4, 0],
        y: -400,
        scale: [0.5, 1.5, 2.5],
        x: [0, driftA, driftB],
      }}
      transition={{
        duration: 5,
        delay,
        repeat: Infinity,
        ease: "easeOut",
      }}
    />
  );
}

// Background smoke flow
function BackgroundSmoke({ count = 15 }: { count?: number }) {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {[...Array(count)].map((_, i) => (
        <SmokeParticle key={i} delay={i * 0.7} x={`${seededRandom(i + 100) * 100}%`} seed={i + 200} />
      ))}
    </div>
  );
}

// Click smoke burst effect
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
          style={{
            left: 0,
            top: 0,
          }}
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

// Flame effect for hero
function FlameEffect() {
  return (
    <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[800px] h-[300px] pointer-events-none">
      {[...Array(12)].map((_, i) => (
        <SmokeParticle key={i} delay={i * 0.4} x={`${30 + seededRandom(i + 400) * 40}%`} seed={i + 500} />
      ))}
      <motion.div
        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-40"
        animate={{
          background: [
            "radial-gradient(ellipse at center, rgba(255,102,0,0.4) 0%, transparent 60%)",
            "radial-gradient(ellipse at center, rgba(255,140,0,0.6) 0%, transparent 60%)",
            "radial-gradient(ellipse at center, rgba(255,102,0,0.4) 0%, transparent 60%)",
          ],
        }}
        transition={{ duration: 2, repeat: Infinity }}
      />
    </div>
  );
}

// ============================================
// ANIMATED COMPONENTS
// ============================================

// Floating emoji
function FloatingEmoji({ emoji, delay, x }: { emoji: string; delay: number; x: string }) {
  return (
    <motion.div
      className="absolute text-5xl opacity-20"
      style={{ left: x, top: "15%" }}
      animate={{
        y: [0, -30, 0],
        rotate: [0, 15, -15, 0],
        scale: [1, 1.2, 1],
      }}
      transition={{
        duration: 4,
        delay,
        repeat: Infinity,
        ease: "easeInOut",
      }}
    >
      {emoji}
    </motion.div>
  );
}

// 2026 Marquee Animation
function YearMarquee() {
  return (
    <div className="relative py-12 overflow-hidden flex items-center min-h-[200px]">
      {/* Glassmorphed horizontal line background */}
      <div className="absolute inset-0 bg-white/5 backdrop-blur-xl border-y border-white/10 flex items-center justify-center">
         <div className="absolute w-full h-[1px] bg-gradient-to-r from-transparent via-orange-500 to-transparent opacity-50"></div>
      </div>
      
      {/* Flowing Marquee Animation */}
      <div className="relative z-10 flex whitespace-nowrap overflow-hidden w-full">
        <motion.div
           animate={{ x: ["0%", "-50%"] }}
           transition={{ duration: 15, ease: "linear", repeat: Infinity }}
           className="flex gap-16 item-center text-6xl md:text-8xl font-black"
        >
          {/* Repeat multiple times for continuous effect */}
          {[...Array(6)].map((_, i) => (
            <div key={i} className="flex items-center gap-16">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-orange-600 drop-shadow-lg">
                2026
              </span>
              <span className="text-3xl text-white opacity-80">
                ✨
              </span>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}

// ============================================
// MENU ITEM CARD
// ============================================

function MenuItemCard({ item, index }: { item: typeof MENU_ITEMS[0]; index: number }) {
  const price = item.sizes ? item.sizes[0].price : item.price;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1, duration: 0.5 }}
      className="group relative bg-gradient-to-br from-[#1a1a1a] to-[#0a0a0a] border border-[#2a2a2a] rounded-2xl overflow-hidden hover:border-orange-500 transition-all duration-300 hover:shadow-[0_0_40px_rgba(255,102,0,0.3)]"
    >
      <div className="h-44 bg-gradient-to-br from-orange-900/30 to-black relative overflow-hidden">
        <img 
          src={item.image || `/images/menu/${item.name.toLowerCase().replace(/[^a-z0-9]/g, '_')}.jpg`} 
          alt={item.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 opacity-90"
        />
        <div className={`absolute top-3 left-3 w-4 h-4 rounded-sm border-2 ${item.isVeg ? "border-green-500 bg-green-500" : "border-red-500 bg-red-500"}`}>
          <div className="w-full h-full rounded-full bg-white" />
        </div>
        {item.isBestSeller && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute top-3 right-3 bg-gradient-to-r from-orange-500 to-yellow-500 text-black text-xs font-black px-3 py-1 rounded-full shadow-lg"
          >
            🔥 BESTSELLER
          </motion.div>
        )}
        <div className="absolute inset-0 bg-orange-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>
      <div className="p-5">
        <h3 className="text-white font-bold text-lg mb-1 line-clamp-1">{item.name}</h3>
        <p className="text-gray-400 text-sm mb-3 line-clamp-2">{item.description}</p>
        <div className="flex items-center justify-between">
          <span className="text-orange-400 font-black text-2xl">₹{price}</span>
          <Link href="/menu">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold px-5 py-2.5 rounded-lg text-sm hover:from-orange-400 hover:to-orange-500 transition-all shadow-lg shadow-orange-500/20"
            >
              Add
            </motion.button>
          </Link>
        </div>
      </div>
    </motion.div>
  );
}

// ============================================
// FEATURE CARDS (Build Combo, Spin & Win, AI)
// ============================================

function FeatureCard({ icon, title, desc, href, color, index }: {
  icon: string;
  title: string;
  desc: string;
  href: string;
  color: string;
  index: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30, rotateX: -15 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.15, duration: 0.6, type: "spring" }}
      whileHover={{ y: -10, scale: 1.02 }}
      className="group relative"
    >
      <Link href={href}>
        <div className={`relative bg-gradient-to-br from-[#1a1a1a] to-[#0a0a0a] border-2 border-[#2a2a2a] rounded-3xl p-8 text-center overflow-hidden transition-all duration-500 hover:border-orange-500 hover:shadow-[0_0_60px_rgba(255,102,0,0.3)]`}>
          {/* Animated background gradient */}
          <div className={`absolute inset-0 bg-gradient-to-br ${color} opacity-0 group-hover:opacity-10 transition-opacity duration-500`} />

          {/* Pulsing ring */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 rounded-full border-2 border-orange-500/30 animate-ping" style={{ animationDuration: '2s' }} />

          {/* Icon container */}
          <motion.div
            className="relative z-10 w-24 h-24 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-orange-500/20 to-orange-600/10 flex items-center justify-center text-5xl border border-orange-500/30 group-hover:border-orange-500 transition-all duration-300"
            whileHover={{ rotate: [0, -10, 10, 0], scale: 1.1 }}
            transition={{ duration: 0.5 }}
          >
            {icon}
          </motion.div>

          <h3 className="relative z-10 text-white font-black text-2xl mb-3 group-hover:text-orange-400 transition-colors">
            {title}
          </h3>
          <p className="relative z-10 text-gray-400 text-sm leading-relaxed group-hover:text-gray-300 transition-colors">
            {desc}
          </p>

          {/* Arrow indicator */}
          <motion.div
            className="absolute bottom-4 left-1/2 -translate-x-1/2 text-orange-500 opacity-0 group-hover:opacity-100 transition-opacity"
            animate={{ x: [0, 5, 0] }}
            transition={{ duration: 1, repeat: Infinity }}
          >
            →
          </motion.div>

          {/* Glow effect */}
          <div className="absolute -inset-1 bg-gradient-to-r from-orange-500 via-yellow-500 to-orange-500 rounded-3xl blur-xl opacity-0 group-hover:opacity-20 transition-opacity duration-500 -z-10" />
        </div>
      </Link>
    </motion.div>
  );
}

// ============================================
// CATEGORY BUTTON
// ============================================

function CategoryButton({ name, icon, active, onClick }: { name: string; icon: string; active: boolean; onClick: () => void }) {
  return (
    <motion.button
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={`flex flex-col items-center gap-3 p-6 rounded-2xl transition-all min-w-[140px] ${
        active
          ? "bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-[0_0_30px_rgba(255,102,0,0.5)] scale-105"
          : "bg-[#1a1a1a] text-gray-400 border border-[#2a2a2a] hover:border-orange-500/50 hover:bg-[#222]"
      }`}
    >
      <span className="text-4xl">{icon}</span>
      <span className="text-sm font-bold whitespace-nowrap">{name}</span>
    </motion.button>
  );
}

// ============================================
// LOGO SECTION
// ============================================

// Logo Section removed

// ============================================
// SMOKE BUTTON WRAPPER
// ============================================

function SmokeButton({ children, onClick, className }: { children: React.ReactNode; onClick?: () => void; className?: string }) {
  const [bursts, setBursts] = useState<{ id: number; x: number; y: number }[]>([]);
  const [nextId, setNextId] = useState(0);

  const handleClick = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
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
// MAIN PAGE COMPONENT
// ============================================

export default function Home() {
  const [mounted, setMounted] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [mobileLite, setMobileLite] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 768px), (prefers-reduced-motion: reduce)");
    const apply = () => setMobileLite(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  const bestSellers = getBestSellers();

  const categories = [
    { name: "All", icon: "🔥" },
    { name: "Burgers", icon: "🍔" },
    { name: "Fries", icon: "🍟" },
    { name: "Shakes", icon: "🥤" },
    { name: "Momos", icon: "🥟" },
    { name: "Rolls", icon: "🌯" },
  ];
  const smokeCount = useMemo(() => (mobileLite ? 5 : 15), [mobileLite]);

  return (
    <>
    <Header />
    <main className="min-h-screen bg-[#0a0a0a] relative overflow-x-hidden pt-0">
      {/* Background smoke effect */}
      {mounted && !mobileLite && <BackgroundSmoke count={smokeCount} />}

      {/* ============================================
          HERO SECTION
      ============================================ */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden py-16">
        <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a0a] via-[#1a0a00] to-[#0a0a0a]" />
        {mounted && !mobileLite && <FlameEffect />}
        {!mobileLite && <FloatingEmoji emoji="🍔" delay={0} x="8%" />}
        {!mobileLite && <FloatingEmoji emoji="🍟" delay={0.7} x="88%" />}
        {!mobileLite && <FloatingEmoji emoji="🥤" delay={1.4} x="15%" />}
        {!mobileLite && <FloatingEmoji emoji="🥟" delay={2.1} x="80%" />}

        <div className="relative z-10 text-center px-4 max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, type: "spring" }}
            className="mb-8"
          >
            <div className="inline-block relative">
              <div className="absolute inset-0 bg-orange-500 blur-[80px] opacity-40" />
              <div className="relative flex flex-col items-center">
                <img 
                  src="/logo.jpeg" 
                  alt="The Snack Shakes Logo" 
                  className="h-32 md:h-48 lg:h-56 w-auto mb-6 rounded-3xl shadow-[0_0_40px_rgba(255,102,0,0.3)] object-cover border-4 border-orange-500/20" 
                />
                <h1 className="text-4xl md:text-6xl lg:text-7xl font-black text-white tracking-tight leading-none">
                  <span className="bg-gradient-to-r from-orange-400 via-orange-500 to-yellow-400 bg-clip-text text-transparent">
                    THE SNACK
                  </span>
                  <br />
                  <span className="text-white">SHAKES</span>
                  <span className="text-orange-500"> CAFE</span>
                </h1>
              </div>
            </div>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="text-xl md:text-2xl text-gray-300 mb-3 font-light"
          >
            🔥 Flame Grilled Burgers & Thick Shakes
          </motion.p>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="text-orange-400 font-bold text-lg mb-8"
          >
            Taste That Makes You Go WOW! 🚀
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            className="flex flex-col sm:flex-row gap-5 justify-center"
          >
            <Link href="/menu">
              <SmokeButton className="bg-gradient-to-r from-orange-500 to-orange-600 text-white font-black text-xl px-12 py-5 rounded-full shadow-[0_0_40px_rgba(255,102,0,0.4)] hover:shadow-[0_0_60px_rgba(255,102,0,0.6)] transition-all">
                🔥 ORDER NOW
              </SmokeButton>
            </Link>
            <Link href="/combo">
              <SmokeButton className="bg-transparent border-2 border-orange-500 text-orange-400 font-bold text-xl px-12 py-5 rounded-full hover:bg-orange-500/10 transition-all">
                🎯 Build Combo
              </SmokeButton>
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            className="flex justify-center gap-10 mt-12 text-center"
          >
            <div>
              <div className="text-3xl font-black text-orange-500">50+</div>
              <div className="text-sm text-gray-400">Menu Items</div>
            </div>
            <div>
              <div className="flex justify-center mb-2">
                <div className="w-10 h-10 rounded-full bg-orange-500/20 flex items-center justify-center shadow-[0_0_20px_rgba(255,102,0,0.4)] border border-orange-500/50">
                  <span className="text-2xl animate-pulse">🔥</span>
                </div>
              </div>
              <div className="text-sm text-gray-400 font-bold uppercase tracking-wider">Fresh & Hot</div>
            </div>
            <div>
              <div className="text-3xl font-black text-orange-500">30min</div>
              <div className="text-sm text-gray-400">Delivery</div>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 0.6 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2"
        >
          <motion.div
            animate={{ y: [0, 15, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="text-orange-400 text-3xl"
          >
            ↓
          </motion.div>
        </motion.div>
      </section>

      {/* ============================================
          WHAT ARE YOU CRAVING - MASSIVE & ATTENTION GRABBING
      ============================================ */}
      <section className="py-20 px-4 relative overflow-hidden">
        {/* Animated background glow */}
        <div className="absolute inset-0">
          <motion.div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full"
            style={{
              background: "radial-gradient(circle, rgba(255,102,0,0.15) 0%, transparent 60%)",
            }}
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.5, 1, 0.5],
            }}
            transition={{ duration: 4, repeat: Infinity }}
          />
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="inline-block mb-10"
            >
              <div className="px-6 py-2.5 rounded-full bg-gradient-to-r from-orange-500/20 to-yellow-500/20 border border-orange-500/40 backdrop-blur-md shadow-[0_0_30px_rgba(255,102,0,0.2)] flex items-center gap-3 group hover:scale-110 transition-transform duration-500">
                <span className="text-2xl">✨</span>
                <span className="text-sm font-black text-orange-400 tracking-[0.3em] uppercase">Crave-Worthy</span>
                <span className="text-2xl">✨</span>
              </div>
            </motion.div>

            <h2 className="text-4xl md:text-6xl lg:text-7xl font-black leading-tight mb-6">
              <span className="bg-gradient-to-r from-orange-300 via-orange-500 to-yellow-400 bg-clip-text text-transparent">
                WHAT ARE
              </span>
              <br />
              <span className="bg-gradient-to-r from-yellow-400 via-orange-500 to-orange-300 bg-clip-text text-transparent">
                YOU CRAVING?
              </span>
            </h2>

            <motion.p
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4 }}
              className="text-lg md:text-xl text-gray-400 max-w-3xl mx-auto font-light mb-12"
            >
              Pick your favorite category and dive into a world of
              <span className="text-orange-400 font-bold"> deliciousness! 🍔🔥</span>
            </motion.p>
          </motion.div>

          {/* Glowing category pills */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
            className="flex gap-4 overflow-x-auto pb-8 pt-4 scrollbar-hide justify-start md:justify-center px-4 snap-x w-full"
          >
            {categories.map((cat, index) => (
              <motion.button
                key={cat.name}
                initial={{ opacity: 0, scale: 0.5 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.05, y: -5 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setActiveCategory(cat.name)}
                className={`relative flex flex-col items-center justify-center gap-2 px-6 py-4 rounded-2xl transition-all min-w-[120px] shrink-0 snap-center group ${
                  activeCategory === cat.name
                    ? "bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-[0_0_30px_rgba(255,102,0,0.5)] border-2 border-transparent scale-105"
                    : "bg-[#1a1a1a] text-gray-400 border border-[#2a2a2a] hover:border-orange-500/50 hover:shadow-[0_0_20px_rgba(255,102,0,0.2)]"
                }`}
              >
                {/* Glow effect for active */}
                {activeCategory === cat.name && (
                  <div className="absolute inset-0 rounded-2xl bg-orange-500 blur-lg opacity-50 -z-10 animate-pulse" />
                )}

                <motion.span
                  className="text-3xl md:text-4xl"
                  animate={activeCategory === cat.name ? { rotate: [0, -10, 10, 0] } : {}}
                  transition={{ duration: 0.5 }}
                >
                  {cat.icon}
                </motion.span>
                <span className="text-sm font-bold whitespace-nowrap">{cat.name}</span>

                {/* Sparkle effect */}
                <AnimatePresence>
                  {activeCategory === cat.name && (
                    <>
                      {[...Array(3)].map((_, i) => (
                        <motion.div
                          key={i}
                          className="absolute text-yellow-400"
                          initial={{ opacity: 0, scale: 0 }}
                          animate={{ opacity: 1, scale: 1, x: (i - 1) * 30, y: -20 }}
                          exit={{ opacity: 0 }}
                        >
                          ✨
                        </motion.div>
                      ))}
                    </>
                  )}
                </AnimatePresence>
              </motion.button>
            ))}
          </motion.div>

          {/* Floating food items decoration */}
          <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
            <motion.div
              className="absolute left-10 top-20 text-6xl opacity-20"
              animate={{ y: [0, -20, 0], rotate: [0, 10, 0] }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              🍔
            </motion.div>
            <motion.div
              className="absolute right-10 top-40 text-6xl opacity-20"
              animate={{ y: [0, -20, 0], rotate: [0, -10, 0] }}
              transition={{ duration: 3, delay: 0.5, repeat: Infinity }}
            >
              🍟
            </motion.div>
            <motion.div
              className="absolute left-20 bottom-20 text-6xl opacity-20"
              animate={{ y: [0, -20, 0], rotate: [0, 15, 0] }}
              transition={{ duration: 3, delay: 1, repeat: Infinity }}
            >
              🥤
            </motion.div>
            <motion.div
              className="absolute right-20 bottom-40 text-6xl opacity-20"
              animate={{ y: [0, -20, 0], rotate: [0, -15, 0] }}
              transition={{ duration: 3, delay: 1.5, repeat: Infinity }}
            >
              🥟
            </motion.div>
          </div>
        </div>
      </section>

      {/* ============================================
          2026 MARQUEE ANIMATION
      ============================================ */}
      <YearMarquee />

      {/* ============================================
          EXPLORE MENU BUTTON (Moved here)
      ============================================ */}
      <section className="py-12 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <Link href="/menu">
            <SmokeButton className={`bg-gradient-to-r from-orange-500 via-orange-600 to-orange-500 text-white font-black text-2xl px-16 py-6 rounded-full shadow-[0_0_50px_rgba(255,102,0,0.5)] hover:shadow-[0_0_80px_rgba(255,102,0,0.7)] transition-all ${mobileLite ? "" : "animate-pulse"}`}>
              Explore Full Menu →
            </SmokeButton>
          </Link>
        </div>
      </section>

      {/* ============================================
          BEST SELLERS
      ============================================ */}
      <section className="py-16 px-4 bg-gradient-to-b from-[#0a0a0a] via-[#1a0a00]/50 to-[#0a0a0a]">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <div className="flex items-center justify-center gap-4 mb-3">
              <div className="h-px w-10 md:w-20 bg-gradient-to-r from-transparent to-orange-500/50" />
              <div className="px-4 py-1.5 rounded-lg bg-orange-500/10 border border-orange-500/30 text-orange-400 text-[10px] md:text-xs font-black tracking-[0.25em] uppercase shadow-[0_0_15px_rgba(255,102,0,0.2)]">
                Our Favorites
              </div>
              <div className="h-px w-10 md:w-20 bg-gradient-to-l from-transparent to-orange-500/50" />
            </div>
            <h2 className="text-4xl md:text-5xl font-black text-white mb-4">
              <span className="text-orange-500">BEST</span> SELLERS
            </h2>
            <p className="text-gray-400 text-lg">Crowd favorites that never disappoint!</p>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {bestSellers.slice(0, 8).map((item, index) => (
              <MenuItemCard key={item.id} item={item} index={index} />
            ))}
          </div>
        </div>
      </section>

      {/* ============================================
          AMAZING FEATURES - ULTRA ATTENTION GRABBING
      ============================================ */}
      <section className="py-20 px-4 relative overflow-hidden">
        {/* Animated gradient background */}
        <div className="absolute inset-0">
          <motion.div
            className="absolute inset-0 opacity-30"
            style={{
              background: "radial-gradient(ellipse at 30% 50%, rgba(255,102,0,0.3) 0%, transparent 50%), radial-gradient(ellipse at 70% 50%, rgba(255,140,0,0.2) 0%, transparent 50%)",
            }}
            animate={{
              scale: [1, 1.1, 1],
              opacity: [0.3, 0.5, 0.3],
            }}
            transition={{ duration: 5, repeat: Infinity }}
          />
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <motion.div
              initial={{ scale: 0 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true }}
              transition={{ type: "spring", stiffness: 200 }}
              className="inline-flex items-center gap-3 bg-gradient-to-r from-orange-500/20 to-orange-600/20 border border-orange-500/30 rounded-full px-6 py-3 mb-6"
            >
              <span className="text-2xl">✨</span>
              <span className="text-orange-400 font-bold">EXCLUSIVE FEATURES</span>
              <span className="text-2xl">✨</span>
            </motion.div>

            <h2 className="text-4xl md:text-6xl font-black text-white mb-5">
              <span className="text-orange-500">AMAZING</span>
              <br />
              <span className="bg-gradient-to-r from-yellow-400 via-orange-500 to-orange-400 bg-clip-text text-transparent">
                FEATURES
              </span>
            </h2>
            <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto">
              Discover what makes <span className="text-orange-400 font-bold">The Snack Shakes Cafe</span> special!
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <FeatureCard
              icon="🎯"
              title="Build Your Combo"
              desc="Mix & match your favorites with special combo pricing. Save more when you bundle!"
              href="/combo"
              color="from-orange-500 to-red-500"
              index={0}
            />
            <FeatureCard
              icon="🎡"
              title="Spin & Win"
              desc="Order and spin the wheel for exciting rewards! Every order is a chance to win big!"
              href="/spin"
              color="from-yellow-500 to-orange-500"
              index={1}
            />
            <FeatureCard
              icon="🤖"
              title="AI Suggestions"
              desc="Let our AI recommend what you should eat based on your mood and preferences!"
              href="/ai-suggest"
              color="from-blue-500 to-purple-500"
              index={2}
            />
          </div>
        </div>
      </section>

      {/* ============================================
          FOOTER MOVED TO GLOBAL COMPONENT
      ============================================ */}
    </main>
    <Footer />
    </>
  );
}
