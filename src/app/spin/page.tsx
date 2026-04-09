"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import toast from "react-hot-toast";
import { useCustomer } from "@/components/auth/CustomerProvider";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

const PRIZES = [
  { label: "10% OFF", color: "#ff6600", textColor: "#fff", icon: "🎉" },
  { label: "2 Points", color: "#1a1a1a", textColor: "#ff6600", icon: "💎" },
  { label: "Better Luck Next Time", color: "#2a2a2a", textColor: "#888", icon: "😅" },
  { label: "5 Points", color: "#ff8533", textColor: "#fff", icon: "🔥" },
  { label: "10 Points", color: "#1a1a1a", textColor: "#ff6600", icon: "🌟" },
  { label: "10% OFF", color: "#cc5200", textColor: "#fff", icon: "💰" },
  { label: "1 Point", color: "#1a1a1a", textColor: "#ff6600", icon: "🎲" },
  { label: "20 Points", color: "#ff6600", textColor: "#fff", icon: "🏆" },
];

export default function SpinWinPage() {
  const { customer, refreshPoints } = useCustomer();
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [winner, setWinner] = useState<string | null>(null);
  const [couponWon, setCouponWon] = useState<string | null>(null);
  const [couponExpiresAt, setCouponExpiresAt] = useState<string | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const wheelRef = useRef<HTMLDivElement>(null);

  const spinsLeft = customer?.availableSpins || 0;

  const spinWheel = async () => {
    if (!customer) {
      toast.error("Please login to play!");
      return;
    }
    if (spinning || spinsLeft <= 0) {
      if (spinsLeft <= 0) {
        toast.error("No spins left! Order to get more spins!");
      }
      return;
    }

    setSpinning(true);
    setWinner(null);
    setCouponWon(null);
    setCouponExpiresAt(null);
    setShowConfetti(false);

    try {
      const res = await fetch("/api/spin/play", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: customer.email })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      // Physics
      const spins = 5 + Math.random() * 2;
      const segmentAngle = 360 / PRIZES.length;
      
      // Calculate rotation to stop at winningIndex
      // The pointer points at the top (0/360deg)
      // Segment i occupies [i*45, (i+1)*45]
      // To have segment i at the top, rotation must be such that (360 - (rotation % 360)) is within that range.
      const targetCenter = 360 - (data.winningIndex * segmentAngle) - (segmentAngle / 2);
      const newRotation = rotation + (spins * 360) + (targetCenter - (rotation % 360));
      
      setRotation(newRotation);

      setTimeout(() => {
        setWinner(data.prize);
        
        if (data.prize !== "Better Luck Next Time") {
          setShowConfetti(true);
          toast.success(data.message);
          if (data.couponCode) setCouponWon(data.couponCode);
          if (data.couponExpiresAt) setCouponExpiresAt(data.couponExpiresAt);
        } else {
          toast("😅 " + data.message);
        }
        
        refreshPoints();
        setSpinning(false);
      }, 4000);

    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Error rewarding prize");
      setSpinning(false);
    }
  };

  if (!customer) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl p-8 max-w-sm w-full text-center">
            <div className="text-6xl mb-4">🎰</div>
            <h2 className="text-2xl font-black text-white mb-2">Login Required</h2>
            <p className="text-gray-400 text-sm mb-6">You must be logged in to spin the wheel and claim rewards.</p>
            <Link href="/">
              <button className="w-full bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold py-3 rounded-xl hover:from-orange-400 hover:to-orange-500 transition-all">
                  Go back to Homepage
              </button>
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] relative flex flex-col">
      <Header />

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-12 flex-1">
        {/* Title */}
        <motion.div
           initial={{ opacity: 0, y: -20 }}
           animate={{ opacity: 1, y: 0 }}
           className="text-center mb-8"
        >
          <h2 className="text-5xl md:text-6xl font-black text-white mb-2">
            🎡 <span className="text-orange-500">SPIN</span> & <span className="text-yellow-400">WIN</span>
          </h2>
          <p className="text-gray-400 text-lg">Spin the wheel and win guaranteed rewards!</p>
          <div className="mt-4 inline-block bg-[#1a1a1a] border border-orange-500/50 rounded-full px-6 py-2">
            <span className="text-orange-400 font-bold tracking-widest uppercase">Available Spins: {spinsLeft}</span>
          </div>
        </motion.div>

        {/* Wheel Container */}
        <div className="relative flex justify-center items-center my-12">
          {/* Outer Glow Ring */}
          <motion.div
             className="absolute w-[340px] h-[340px] md:w-[440px] md:h-[440px] rounded-full"
             style={{
               background: "conic-gradient(from 0deg, #ff6600, #ff8533, #ff6600, #ff8533, #ff6600)",
             }}
             animate={{ rotate: 360 }}
             transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
          />

          {/* Wheel */}
          <motion.div
             ref={wheelRef}
             className="relative w-[320px] h-[320px] md:w-[420px] md:h-[420px] rounded-full overflow-hidden border-4 border-[#1a1a1a] shadow-2xl"
             style={{
               background: "conic-gradient(from 0deg, " + 
                 PRIZES.map((p, i) => `${p.color} ${i * (360/PRIZES.length)}deg ${(i + 1) * (360/PRIZES.length)}deg`).join(", ") + ")",
             }}
             animate={{ rotate: rotation }}
             transition={{ duration: 4, ease: [0.2, 0.8, 0.2, 1] }}
          >
             {/* Prize Labels */}
             {PRIZES.map((prize, index) => {
               const angle = (index * 360) / PRIZES.length;
               return (
                  <div
                    key={index}
                    className="absolute w-full h-full flex items-center justify-center pointer-events-none"
                    style={{
                      transform: `rotate(${angle}deg)`,
                    }}
                  >
                    <div style={{ transform: `rotate(${180 / PRIZES.length}deg)` }}>
                      <div className="flex flex-col items-center -translate-y-[110px] md:-translate-y-[150px]">
                        <span className="text-3xl md:text-4xl mb-1">{prize.icon}</span>
                        <span
                          className="font-black text-xs md:text-[13px] whitespace-nowrap drop-shadow-md"
                          style={{ color: prize.textColor }}
                        >
                          {prize.label}
                        </span>
                      </div>
                    </div>
                  </div>
               );
             })}
          </motion.div>

          {/* Center Button */}
          <motion.button
             whileHover={{ scale: 1.05 }}
             whileTap={{ scale: 0.95 }}
             onClick={spinWheel}
             disabled={spinning || spinsLeft <= 0}
             className="absolute w-24 h-24 md:w-32 md:h-32 rounded-full bg-gradient-to-br from-orange-500 to-orange-600 text-white font-black text-lg md:text-xl shadow-[0_0_40px_rgba(255,102,0,0.6)] border-4 border-[#1a1a1a] disabled:opacity-50 disabled:cursor-not-allowed z-10"
          >
             {spinning ? (
               <motion.span
                 animate={{ rotate: 360 }}
                 transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                 className="inline-block"
               >
                 ⏳
               </motion.span>
             ) : (
               "SPIN!"
             )}
          </motion.button>

          {/* Pointer */}
          <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-20">
             <div className="w-0 h-0 border-l-[15px] border-l-transparent border-r-[15px] border-r-transparent border-t-[30px] border-t-orange-500 drop-shadow-lg" />
          </div>
        </div>

        {/* Winner Display */}
        <AnimatePresence>
          {winner && (
             <motion.div
               initial={{ opacity: 0, scale: 0.5, y: 20 }}
               animate={{ opacity: 1, scale: 1, y: 0 }}
               exit={{ opacity: 0, scale: 0.5 }}
               className="text-center mb-8"
             >
               <div className="bg-gradient-to-r from-[#1a1a1a] to-[#2a2a2a] border border-orange-500/50 rounded-2xl p-6 max-w-md mx-auto">
                 <p className="text-gray-400 mb-2">You won:</p>
                 <h3 className={`text-3xl font-black mb-4 ${winner === "Better Luck Next Time" ? "text-gray-500" : "text-orange-400"}`}>
                   {winner === "Better Luck Next Time" ? "😅 Better luck next time" : `🎉 ${winner}`}
                 </h3>
                 {couponWon && (
                   <div className="bg-orange-500/10 border border-orange-500/50 p-4 rounded-xl">
                      <p className="text-sm text-gray-300">Your unique 10% OFF coupon code (Min order ₹200):</p>
                      <p className="text-2xl font-black text-orange-500 tracking-widest mt-2 select-all">{couponWon}</p>
                      {couponExpiresAt ? (
                        <p className="text-xs text-red-300 mt-2">Expires on {new Date(couponExpiresAt).toLocaleString()}</p>
                      ) : null}
                   </div>
                 )}
               </div>
             </motion.div>
          )}
        </AnimatePresence>

        {/* Confetti */}
        <AnimatePresence>
          {showConfetti && (
             <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden text-2xl">
               {[...Array(50)].map((_, i) => (
                 <motion.div
                   key={i}
                   className="absolute"
                   style={{
                     left: `${Math.random() * 100}%`,
                     top: -20,
                   }}
                   initial={{ y: -20, rotate: 0, opacity: 1 }}
                   animate={{
                     y: window.innerHeight + 20,
                     rotate: Math.random() * 720 - 360,
                     x: Math.random() * 200 - 100,
                   }}
                   exit={{ opacity: 0 }}
                   transition={{
                     duration: 2 + Math.random() * 2,
                     delay: Math.random() * 0.5,
                     ease: "easeOut",
                   }}
                 >
                   ✨
                 </motion.div>
               ))}
             </div>
          )}
        </AnimatePresence>

      </main>
      <Footer />
    </div>
  );
}
