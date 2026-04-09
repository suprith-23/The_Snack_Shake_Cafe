"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/Button";

interface SpinReward {
  label: string;
  type: "discount" | "free_item" | "bonus_points";
  value: string;
  color: string;
  idx: number;
  code?: string;
  expiresAt?: string | null;
  icon?: string;
}

const REWARDS: SpinReward[] = [
  { idx: 0, label: "10% Off", type: "discount", value: "10", color: "#ff6600", icon: "🎟️" },
  { idx: 1, label: "Free Fries", type: "free_item", value: "fries", color: "#1a1a1a", icon: "🍟" },
  { idx: 2, label: "50 Pts", type: "bonus_points", value: "50", color: "#cc5200", icon: "🌟" },
  { idx: 3, label: "5% Off", type: "discount", value: "5", color: "#1a1a1a", icon: "💰" },
  { idx: 4, label: "Free Drink", type: "free_item", value: "drink", color: "#ff8533", icon: "🥤" },
  { idx: 5, label: "100 Pts", type: "bonus_points", value: "100", color: "#1a1a1a", icon: "💎" },
];

interface SpinWheelProps {
  orderId: string;
  email?: string;
  onComplete?: (reward: { type: string; value: string; label: string }) => void;
  onClose?: () => void;
}

export function SpinWheel({ orderId, email, onComplete, onClose }: SpinWheelProps) {
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [reward, setReward] = useState<SpinReward | null>(null);
  const [showResult, setShowResult] = useState(false);

  const segmentAngle = 360 / REWARDS.length;

  const spin = useCallback(async () => {
    if (isSpinning) return;
    
    setIsSpinning(true);
    setShowResult(false);
    setReward(null);
    
    try {
      const res = await fetch("/api/spin-reward", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ orderId, email: email || "" }),
      });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error);

      const winningIndex = data.winningIndex;
      const spins = 5 + Math.floor(Math.random() * 3);
      
      // Pointer is at the top (0deg).
      // Segment i starts at i*60. To bring center of segment i to the top:
      // rotation % 360 = 360 - (i * 60) - 30
      const targetCenter = 360 - (winningIndex * segmentAngle) - (segmentAngle / 2);
      const totalRotation = rotation + (spins * 360) + (targetCenter - (rotation % 360));
      
      setRotation(totalRotation);
      
      setTimeout(() => {
        const resultReward = {
          ...REWARDS[winningIndex],
          code: data.couponCode,
          expiresAt: data.couponExpiresAt ?? null,
        };
        setReward(resultReward);
        setShowResult(true);
        setIsSpinning(false);
        onComplete?.({
          type: resultReward.type,
          value: resultReward.value,
          label: resultReward.label,
        });
      }, 4000);

    } catch (e) {
      console.error("Spin error:", e);
      setIsSpinning(false);
    }
  }, [isSpinning, rotation, segmentAngle, orderId, email, onComplete]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="relative w-full max-w-md overflow-hidden rounded-3xl border border-[#2a2a2a] bg-[#1a1a1a] p-1 shadow-2xl"
      >
        <div className="bg-[#0a0a0a] rounded-[22px] p-6">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <div className="text-2xl font-black text-white tracking-tight">Order Reward!</div>
              <p className="text-xs text-gray-500 uppercase font-bold tracking-widest mt-1">Order #{orderId.slice(-6).toUpperCase()}</p>
            </div>
            <button
              onClick={onClose}
              className="rounded-full bg-[#1a1a1a] p-2 text-gray-400 hover:text-white transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>

          <div className="relative mx-auto mb-10 h-72 w-72 flex items-center justify-center">
            {/* Pointer */}
            <div className="absolute -top-2 left-1/2 z-20 -translate-x-1/2">
               <div className="w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-t-[24px] border-t-orange-500 drop-shadow-[0_0_10px_rgba(255,102,0,0.5)]" />
            </div>
            
            {/* Wheel */}
            <motion.div
              className="relative h-64 w-64 rounded-full border-4 border-[#1a1a1a] shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden"
              animate={{ rotate: rotation }}
              transition={{ 
                duration: 4, 
                ease: [0.15, 0, 0.15, 1],
              }}
              style={{
                background: `conic-gradient(
                  ${REWARDS.map((r, i) => `${r.color} ${i * segmentAngle}deg ${(i + 1) * segmentAngle}deg`).join(", ")}
                )`,
              }}
            >
              {/* Segments Text & Icons */}
              {REWARDS.map((r, i) => {
                const angle = i * segmentAngle + segmentAngle / 2;
                return (
                  <div
                    key={i}
                    className="absolute inset-0 h-full w-full flex items-center justify-center pointer-events-none"
                    style={{
                      transform: `rotate(${angle}deg)`,
                    }}
                  >
                    <div className="flex flex-col items-center -translate-y-[85px]">
                      <span className="text-2xl mb-1 drop-shadow-md">{r.icon}</span>
                      <span className="text-[10px] font-black text-white uppercase tracking-tighter drop-shadow-md">
                        {r.label}
                      </span>
                    </div>
                  </div>
                );
              })}
              
              {/* Center circle Overlay */}
              <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />
            </motion.div>

            {/* Hub */}
            <div className="absolute left-1/2 top-1/2 h-14 w-14 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#1a1a1a] border-4 border-[#2a2a2a] shadow-xl flex items-center justify-center z-10">
               <div className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
            </div>
          </div>

          <AnimatePresence mode="wait">
            {!showResult ? (
              <motion.div
                key="spin"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-center"
              >
                <button 
                  onClick={spin} 
                  disabled={isSpinning}
                  className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 text-white font-black py-4 rounded-2xl shadow-lg shadow-orange-500/20 disabled:opacity-50 transition-all active:scale-95 uppercase tracking-widest text-sm"
                >
                  {isSpinning ? (
                    <span className="flex items-center justify-center gap-2">
                       <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                       Spinning...
                    </span>
                  ) : "Spin for Reward!"}
                </button>
                <p className="mt-4 text-xs font-bold text-gray-500 uppercase tracking-widest">
                  Thank you for your order!
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center"
              >
                <div className="mb-6 bg-gradient-to-br from-[#1a1a1a] to-[#0a0a0a] border border-[#2a2a2a] rounded-2xl p-4">
                   <div className="text-4xl mb-2">{reward?.icon}</div>
                   <div className="text-2xl font-black text-white">{reward?.label}</div>
                   <p className="text-xs text-gray-500 mt-1">WINNER!</p>
                </div>

                {reward?.code && (
                  <div className="mb-6 rounded-2xl border-2 border-dashed border-orange-500/30 bg-orange-500/5 p-4 group relative overflow-hidden">
                    <p className="text-[10px] font-black text-orange-500/50 uppercase tracking-widest mb-2 text-left">Coupon Code</p>
                    <div className="flex items-center justify-between">
                       <span className="text-2xl font-black text-white tracking-[0.2em]">{reward.code}</span>
                       <button 
                         onClick={() => {
                           navigator.clipboard.writeText(reward.code!);
                           // toast handled by caller maybe? Let's just do it
                        }}
                         className="p-2 bg-[#1a1a1a] hover:bg-[#2a2a2a] rounded-lg transition-colors text-gray-400 hover:text-white"
                       >
                         📋
                       </button>
                    </div>
                    <div className="mt-2 text-[10px] text-gray-500 text-left">View this anytime in your <span className="text-orange-500">Rewards</span> tab.</div>
                    {reward.expiresAt ? (
                      <div className="mt-1 text-[10px] text-red-300 text-left">Expires: {new Date(reward.expiresAt).toLocaleString()}</div>
                    ) : null}
                  </div>
                )}
                
                <p className="mb-6 text-sm text-gray-400 font-medium">
                  {reward?.type === "discount" && "Apply this code at your next checkout!"}
                  {reward?.type === "free_item" && "Claim your free item on your next order!"}
                  {reward?.type === "bonus_points" && "Points have been credited to your loyalty account!"}
                </p>
                
                <Button onClick={onClose} className="w-full h-12 rounded-xl text-sm font-bold">
                   Awesome!
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
