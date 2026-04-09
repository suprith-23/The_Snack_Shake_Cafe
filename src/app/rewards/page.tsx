"use client";

import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import Link from "next/link";
import { motion } from "framer-motion";
import { useCustomer } from "@/components/auth/CustomerProvider";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

type Reward = { _id: string; name: string; description: string; pointsCost: number; active: boolean };
type CustomerView = {
  email: string;
  name?: string;
  points: number;
  history: Array<{ kind: "earn" | "redeem"; points: number; note?: string; createdAt?: string }>;
};
type CouponView = {
  _id: string;
  code: string;
  kind: "percent" | "fixed" | "free_item";
  value: number;
  minOrderAmount: number;
  maxDiscount: number;
  title?: string;
  expiresAt?: string | null;
  usedAt?: string | null;
};

export default function RewardsPage() {
  const { customer, refreshPoints } = useCustomer();
  const [customerData, setCustomerData] = useState<CustomerView | null>(null);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [myCoupons, setMyCoupons] = useState<CouponView[]>([]);
  const [expiredCoupons, setExpiredCoupons] = useState<CouponView[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function load() {
      if (!customer) return;
      setLoading(true);
      try {
         const res = await fetch(`/api/loyalty/me?email=${encodeURIComponent(customer.email)}`, {
           cache: "no-store",
         });
         const data = await res.json();
         if (!res.ok) throw new Error(data.error);
         
         setCustomerData(data.customer ?? null);
         setRewards(data.rewards ?? []);
         setMyCoupons(data.myCoupons ?? []);
         setExpiredCoupons(data.expiredCoupons ?? []);
      } catch (e) {
         toast.error("Failed to load rewards");
      } finally {
         setLoading(false);
      }
    }
    load();
  }, [customer]);

  if (!customer) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl p-8 max-w-sm w-full text-center">
            <div className="text-6xl mb-4">🎁</div>
            <h2 className="text-2xl font-black text-white mb-2">Login Required</h2>
            <p className="text-gray-400 text-sm mb-6">You must be logged in to view and claim rewards.</p>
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
    <div className="min-h-screen bg-[#0a0a0a] flex flex-col">
      <Header />
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8">
        
        <div className="mb-8 text-center">
          <h1 className="text-4xl md:text-5xl font-black text-white mb-2">
            <span className="text-orange-500">YOUR</span> REWARDS
          </h1>
          <p className="text-gray-400">Redeem your points for exclusive coupons!</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Points Card */}
          <div className="md:col-span-1 space-y-6">
             <div className="bg-gradient-to-br from-[#1a1a1a] to-[#0a0a0a] border border-[#2a2a2a] rounded-3xl p-6 text-center hover:border-orange-500/50 transition-all relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-500 to-yellow-500"></div>
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-2">Available Points</h3>
                <div className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-br from-orange-400 to-orange-600 drop-shadow-lg mb-2 inline-block">
                  {customerData?.points ?? customer.points}
                </div>
                <p className="text-xs text-gray-500 truncate">{customer.email}</p>
             </div>

             <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-3xl p-6">
                <h3 className="font-bold text-white mb-4">Recent History</h3>
                {customerData && customerData.history.length > 0 ? (
                  <div className="space-y-4">
                     {customerData.history.slice(-5).reverse().map((h, i) => (
                       <div key={i} className="flex justify-between items-center bg-[#0a0a0a] p-3 rounded-xl border border-[#2a2a2a]">
                          <div>
                            <div className="text-sm font-bold text-white">{h.note || (h.kind === "earn" ? "Earned Points" : "Redeemed Reward")}</div>
                            <div className="text-xs text-gray-500">{new Date(h.createdAt || Date.now()).toLocaleDateString()}</div>
                          </div>
                          <div className={`font-black ${h.kind === "earn" ? "text-green-500" : "text-red-500"}`}>
                             {h.kind === "earn" ? "+" : "-"}{h.points}
                          </div>
                       </div>
                     ))}
                  </div>
                ) : (
                  <div className="text-center text-gray-500 text-sm py-4">No point history yet.</div>
                )}
              </div>
          </div>
          {/* Catalog & Coupons */}
          <div className="md:col-span-2 space-y-8">
            
            {/* My Active Coupons */}
            {myCoupons.length > 0 && (
              <div>
                <h2 className="text-2xl font-black text-white mb-4">Your Active Coupons</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {myCoupons.map((c, i) => (
                    <motion.div
                      key={c._id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="bg-orange-500/10 border border-orange-500/30 rounded-2xl p-5 relative overflow-hidden group"
                    >
                      <div className="flex justify-between items-start mb-2">
                         <h3 className="text-xl font-black text-white tracking-widest">{c.code}</h3>
                         <button 
                           onClick={() => {
                             navigator.clipboard.writeText(c.code);
                             toast.success("Code copied!");
                           }}
                           className="p-2 bg-white/5 hover:bg-white/10 rounded-lg transition-colors text-gray-400 hover:text-white"
                           title="Copy Code"
                         >
                           📋
                         </button>
                      </div>
                      <div className="mt-2 text-sm text-gray-300">
                        {c.kind === "percent" ? `${c.value}% OFF` : c.kind === "fixed" ? `₹${c.value} OFF` : c.title || "Free item offer"}
                        {c.minOrderAmount > 0 && <span className="block text-orange-400 mt-1 font-bold text-xs">Min Order: ₹{c.minOrderAmount}</span>}
                        {c.maxDiscount > 0 && <span className="block text-gray-400 text-xs">Max Discount: ₹{c.maxDiscount}</span>}
                        {c.expiresAt && <span className="block text-red-400 text-xs mt-1 font-medium">Expires: {new Date(c.expiresAt).toLocaleDateString()}</span>}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* Redeem Catalog */}
            <div>
              <h2 className="text-2xl font-black text-white mb-4">Redeem Rewards</h2>
            {loading ? (
               <div className="text-center text-orange-500 py-10">Loading catalog...</div>
            ) : rewards.length === 0 ? (
               <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-3xl p-10 text-center text-gray-500">
                  No rewards available at the moment.
               </div>
            ) : (
               <div className="grid gap-4">
                 {rewards.map((r, i) => (
                   <motion.div
                     key={r._id}
                     initial={{ opacity: 0, y: 10 }}
                     animate={{ opacity: 1, y: 0 }}
                     transition={{ delay: i * 0.1 }}
                     className="bg-gradient-to-r from-[#1a1a1a] to-[#0a0a0a] border border-[#2a2a2a] rounded-2xl p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:border-orange-500/30 transition-all"
                   >
                     <div>
                       <h3 className="text-lg font-bold text-white">{r.name}</h3>
                       <p className="text-sm text-gray-400">{r.description}</p>
                     </div>
                     <div className="flex items-center gap-3 w-full sm:w-auto shrink-0">
                       <span className="text-orange-400 font-black px-3 py-1 bg-orange-500/10 rounded-lg">{r.pointsCost} pts</span>
                       <button
                         disabled={(customerData?.points || 0) < r.pointsCost}
                         onClick={async () => {
                           try {
                             const res = await fetch("/api/loyalty/redeem", {
                               method: "POST",
                               headers: { "content-type": "application/json" },
                               body: JSON.stringify({ email: customer.email, rewardId: r._id }),
                             });
                             const data = await res.json();
                             if (!res.ok) throw new Error(data.error);
                             toast.success(`Redeemed ${r.name}! Check your coupons.`);
                             refreshPoints();
                             // Refresh local data to show new points + history
                             const pointsRes = await fetch(`/api/loyalty/me?email=${encodeURIComponent(customer.email)}`, { cache: "no-store" });
                             const pData = await pointsRes.json();
                             if(pData.customer) setCustomerData(pData.customer);
                             if(pData.myCoupons) setMyCoupons(pData.myCoupons);
                             if(pData.expiredCoupons) setExpiredCoupons(pData.expiredCoupons);
                           } catch (e) {
                             toast.error(e instanceof Error ? e.message : "Redeem failed");
                           }
                         }}
                         className="flex-1 sm:flex-none bg-[#2a2a2a] hover:bg-orange-500 text-white disabled:opacity-30 disabled:hover:bg-[#2a2a2a] transition-colors py-2 px-6 rounded-xl font-bold"
                       >
                         Redeem
                       </button>
                     </div>
                   </motion.div>
                 ))}
               </div>
            )}
            </div>

            {/* Used / Expired Coupons */}
            {expiredCoupons.length > 0 && (
              <div>
                <h2 className="text-2xl font-black text-white mb-4">Used or Expired</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {expiredCoupons.map((c) => (
                    <div key={c._id} className="bg-white/[0.02] border border-white/10 rounded-2xl p-5 opacity-80">
                      <h3 className="text-lg font-black text-gray-300 tracking-widest">{c.code}</h3>
                      <div className="mt-2 text-sm text-gray-400">
                        {c.kind === "percent" ? `${c.value}% OFF` : c.kind === "fixed" ? `₹${c.value} OFF` : c.title || "Free item offer"}
                        {c.usedAt ? <span className="block text-yellow-400 text-xs mt-1">Used on {new Date(c.usedAt).toLocaleDateString()}</span> : null}
                        {!c.usedAt && c.expiresAt ? <span className="block text-red-400 text-xs mt-1">Expired on {new Date(c.expiresAt).toLocaleDateString()}</span> : null}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
