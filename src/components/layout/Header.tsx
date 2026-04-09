"use client";

import Link from "next/link";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useCustomer } from "../auth/CustomerProvider";

export function Header() {
  const { customer, sendOtp, verifyOtp, logout } = useCustomer();
  const [modalOpen, setModalOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"email" | "otp">("email");
  const [loading, setLoading] = useState(false);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@")) return;
    setLoading(true);
    const ok = await sendOtp(email);
    if (ok) setStep("otp");
    setLoading(false);
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length < 4) return;
    setLoading(true);
    const ok = await verifyOtp(email, otp, name);
    if (ok) {
      setModalOpen(false);
      setStep("email");
      setOtp("");
      setEmail("");
      setName("");
    }
    setLoading(false);
  };

  return (
    <>
      <header className="sticky top-0 z-50 bg-[#0a0a0a]/90 backdrop-blur-xl border-b border-[#2a2a2a] w-full">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <img 
              src="/logo.jpeg" 
              alt="SSC Logo" 
              className="w-12 h-12 object-cover rounded-xl shadow-lg border border-orange-500/20 group-hover:border-orange-500 transition-all" 
            />
            <div>
              <h1 className="text-xl font-black leading-tight tracking-tight">
                <span className="text-orange-500">SNACK</span>
                <span className="text-white relative">
                  SHAKES
                </span>
              </h1>
            </div>
          </Link>

          <div className="flex items-center gap-4 text-sm font-bold">
            {!customer && (
              <>
                <Link href="/admin" className="hidden sm:block text-gray-400 hover:text-orange-400 transition-colors">Admin</Link>
                <Link href="/pos" className="hidden sm:block text-gray-400 hover:text-orange-400 transition-colors">Staff</Link>
                <div className="w-px h-6 bg-[#2a2a2a] mx-2 hidden sm:block"></div>
              </>
            )}

            {customer ? (
              <div className="flex items-center gap-3">
                <div className="hidden md:flex flex-col text-right">
                  <span className="text-white text-xs truncate max-w-[150px]">{customer.name || customer.email}</span>
                  <span className="text-orange-400 text-xs shadow-orange-500 drop-shadow-md">{customer.points} Pts</span>
                </div>
                <Link href="/rewards">
                  <button className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-4 py-2 rounded-lg shadow-lg shadow-orange-500/20 hover:shadow-orange-500/40 transition-all">
                    Rewards 🎁
                  </button>
                </Link>
                <button onClick={logout} className="text-xs text-gray-500 hover:text-red-400 transition-colors ml-2">
                  Logout
                </button>
              </div>
            ) : (
              <button 
                onClick={() => setModalOpen(true)}
                className="bg-[#1a1a1a] border border-[#2a2a2a] hover:border-orange-500 hover:text-orange-400 text-gray-300 px-5 py-2 rounded-lg transition-all"
              >
                Customer Login
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Login Modal */}
      <AnimatePresence>
        {modalOpen && !customer && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setModalOpen(false)}
            />
            
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative bg-gradient-to-br from-[#1a1a1a] to-[#0a0a0a] border border-[#2a2a2a] p-8 rounded-2xl w-full max-w-sm shadow-2xl"
            >
              <button onClick={() => setModalOpen(false)} className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors">✕</button>
              
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-600 rounded-full flex items-center justify-center text-3xl mx-auto mb-4 shadow-[0_0_20px_rgba(255,102,0,0.4)]">
                   ✉️
                </div>
                <h2 className="text-2xl font-black text-white mb-1">Welcome Back</h2>
                <p className="text-sm text-gray-400">Login with email to claim rewards!</p>
              </div>

              {step === "email" ? (
                <form onSubmit={handleSendOtp} className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-gray-400 mb-1 block">Email Address</label>
                    <input 
                      type="email" 
                      required
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="e.g. john@example.com"
                      className="w-full h-12 bg-[#0a0a0a] border border-[#2a2a2a] rounded-xl px-4 text-white outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-400 mb-1 block">Name (If new)</label>
                    <input 
                      type="text" 
                      value={name}
                      onChange={e => setName(e.target.value)}
                      placeholder="e.g. John Doe"
                      className="w-full h-12 bg-[#0a0a0a] border border-[#2a2a2a] rounded-xl px-4 text-white outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium"
                    />
                  </div>
                  <button 
                    disabled={loading || !email.includes("@")}
                    className="w-full h-12 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold rounded-xl hover:from-orange-400 hover:to-orange-500 transition-all disabled:opacity-50 mt-2"
                  >
                    {loading ? "Sending..." : "Send Code"}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  <div className="text-xs text-orange-400 text-center mb-2">Check your inbox for the code!</div>
                  <div>
                    <label className="text-xs font-bold text-gray-400 mb-1 block">Verification Code</label>
                    <input 
                      type="text" 
                      required
                      value={otp}
                      onChange={e => setOtp(e.target.value)}
                      placeholder="123456"
                      className="w-full h-12 bg-[#0a0a0a] border border-[#2a2a2a] rounded-xl px-4 text-white text-center tracking-[0.5em] text-lg outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-black"
                    />
                  </div>
                  <button 
                    disabled={loading || otp.length < 4}
                    className="w-full h-12 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold rounded-xl hover:from-orange-400 hover:to-orange-500 transition-all disabled:opacity-50 mt-2"
                  >
                    {loading ? "Verifying..." : "Verify & Login"}
                  </button>
                  <button type="button" onClick={() => setStep("email")} className="w-full text-xs text-gray-500 hover:text-white transition-colors text-center mt-3">
                    Change Email Address
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
