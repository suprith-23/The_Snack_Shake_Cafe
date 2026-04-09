"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import toast from "react-hot-toast";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Something went wrong");
      }

      setSubmitted(true);
      toast.success("Recovery instructions sent!");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to process request");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-orange-500/10 blur-[120px] rounded-full pointer-events-none" />
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md z-10"
      >
        <div className="bg-[#111111]/80 backdrop-blur-xl border border-[#2a2a2a] p-8 md:p-10 rounded-3xl shadow-2xl text-center">
          <div className="mb-8">
            <div className="w-16 h-16 bg-orange-500/10 border border-orange-500/30 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-6">
              🔑
            </div>
            <h1 className="text-3xl font-black text-white mb-2 tracking-tight">
              Forgot Password?
            </h1>
            <p className="text-gray-400 text-sm">
              {submitted 
                ? "Check your inbox for recovery instructions." 
                : "No worries! Enter your email and we'll help you get back in."}
            </p>
          </div>

          {!submitted ? (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="text-xs font-bold text-gray-500 mb-2 block uppercase tracking-widest text-left">
                  Account Email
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

              <button
                disabled={loading}
                className="w-full h-12 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-black rounded-xl shadow-lg shadow-orange-500/20 hover:shadow-orange-500/40 hover:from-orange-400 hover:to-orange-500 transition-all active:scale-[0.98] disabled:opacity-50 text-sm uppercase tracking-widest"
              >
                {loading ? "Processing..." : "Reset Password"}
              </button>
            </form>
          ) : (
            <div className="py-4">
              <button
                onClick={() => setSubmitted(false)}
                className="text-orange-500 font-bold hover:text-orange-400 transition-colors underline underline-offset-4"
              >
                Didn't receive an email? Try again
              </button>
            </div>
          )}

          <div className="mt-8 pt-8 border-t border-[#2a2a2a]">
            <Link href="/auth/login" className="text-sm text-gray-500 hover:text-orange-400 transition-colors">
              ← Back to Login
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
