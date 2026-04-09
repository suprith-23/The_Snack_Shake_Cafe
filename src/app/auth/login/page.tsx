"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import toast from "react-hot-toast";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/admin";
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Login failed");
      }

      toast.success("Welcome back!");
      
      let finalUrl = callbackUrl;
      const originalCallback = searchParams.get("callbackUrl");
      
      // If no specific callback was requested, route by role
      if (!originalCallback) {
        if (data.user?.role === "staff") {
          finalUrl = "/pos";
        } else if (data.user?.role === "admin") {
          finalUrl = "/admin";
        }
      }

      router.push(finalUrl);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-orange-500/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-orange-600/5 blur-[120px] rounded-full pointer-events-none" />
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md z-10"
      >
        <div className="bg-[#111111]/80 backdrop-blur-xl border border-[#2a2a2a] p-8 md:p-10 rounded-3xl shadow-2xl">
          <div className="text-center mb-10">
            <Link href="/" className="inline-block mb-6 relative group">
              <div className="absolute inset-0 bg-orange-500 blur-2xl opacity-20 group-hover:opacity-40 transition-opacity" />
              <img 
                src="/logo.jpeg" 
                alt="SSC Logo" 
                className="w-20 h-20 object-cover rounded-2xl border-2 border-orange-500/30 group-hover:border-orange-500 transition-all relative z-10 mx-auto" 
              />
            </Link>
            <h1 className="text-3xl font-black text-white mb-2 tracking-tight">
              Staff Portal
            </h1>
            <p className="text-gray-400 text-sm">
              Enter your credentials to access the dashboard
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="text-xs font-bold text-gray-500 mb-2 block uppercase tracking-widest text-left">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@snackshakes.com"
                className="w-full h-12 bg-[#0a0a0a] border border-[#2a2a2a] rounded-xl px-4 text-white outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium"
              />
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <label className="text-xs font-bold text-gray-500 block uppercase tracking-widest text-left">
                  Password
                </label>
                <Link 
                  href="/auth/forgot-password" 
                  className="text-xs font-bold text-orange-500 hover:text-orange-400 transition-colors"
                >
                  Forgot?
                </Link>
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-12 bg-[#0a0a0a] border border-[#2a2a2a] rounded-xl px-4 text-white outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium"
              />
            </div>

            <button
              disabled={loading}
              className="w-full h-12 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-black rounded-xl shadow-lg shadow-orange-500/20 hover:shadow-orange-500/40 hover:from-orange-400 hover:to-orange-500 transition-all active:scale-[0.98] disabled:opacity-50 mt-4 text-sm uppercase tracking-widest"
            >
              {loading ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                  <span>Verifying...</span>
                </div>
              ) : (
                "Access Dashboard"
              )}
            </button>
          </form>

          <div className="mt-10 text-center">
            <p className="text-xs text-gray-500">
              Need access? Contact the systems administrator.
            </p>
          </div>
        </div>

        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8 text-center"
        >
          <Link href="/" className="text-sm text-gray-500 hover:text-orange-400 transition-colors">
            ← Back to Customer Site
          </Link>
        </motion.div>
      </motion.div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-orange-500/20 border-t-orange-500 rounded-full animate-spin" />
      </div>
    }>
      <LoginContent />
    </Suspense>
  );
}
