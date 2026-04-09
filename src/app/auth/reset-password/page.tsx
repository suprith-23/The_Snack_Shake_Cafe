"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import toast from "react-hot-toast";

function getStrength(password: string) {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[a-z]/.test(password)) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  return score;
}

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const strength = getStrength(password);
  const strengthLabel =
    strength <= 2 ? "Weak" : strength <= 3 ? "Moderate" : strength <= 4 ? "Strong" : "Very strong";
  const strengthColor =
    strength <= 2 ? "bg-red-500" : strength <= 3 ? "bg-yellow-500" : strength <= 4 ? "bg-orange-500" : "bg-green-500";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      toast.error("Reset link is invalid");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password, confirmPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to reset password");
      setDone(true);
      toast.success("Password updated successfully");
      setTimeout(() => {
        router.push("/auth/login");
      }, 1200);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to reset password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-orange-500/10 blur-[120px] rounded-full pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md z-10"
      >
        <div className="bg-[#111111]/80 backdrop-blur-xl border border-[#2a2a2a] p-8 md:p-10 rounded-3xl shadow-2xl text-center">
          <div className="mb-8">
            <div className="w-16 h-16 bg-orange-500/10 border border-orange-500/30 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-6">
              🔐
            </div>
            <h1 className="text-3xl font-black text-white mb-2 tracking-tight">Set New Password</h1>
            <p className="text-gray-400 text-sm">
              {done ? "Password changed. Redirecting to login..." : "Create a new password for your account."}
            </p>
          </div>

          {!done ? (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="text-xs font-bold text-gray-500 mb-2 block uppercase tracking-widest text-left">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full h-12 bg-[#0a0a0a] border border-[#2a2a2a] rounded-xl px-4 text-white outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium"
                />
                <div className="mt-2">
                  <div className="h-2 rounded-full bg-[#1f1f1f] overflow-hidden">
                    <div
                      className={`h-full ${strengthColor} transition-all duration-300`}
                      style={{ width: `${(strength / 5) * 100}%` }}
                    />
                  </div>
                  <p className="text-xs text-gray-400 mt-1">
                    Strength: <span className="text-white font-semibold">{strengthLabel}</span>
                  </p>
                  <p className="text-[11px] text-gray-500 mt-1">
                    Use 8+ chars with uppercase, lowercase, number, and special character.
                  </p>
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-gray-500 mb-2 block uppercase tracking-widest text-left">
                  Confirm Password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full h-12 bg-[#0a0a0a] border border-[#2a2a2a] rounded-xl px-4 text-white outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium"
                />
              </div>
              <button
                disabled={loading || !token || strength < 5}
                className="w-full h-12 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-black rounded-xl shadow-lg shadow-orange-500/20 hover:shadow-orange-500/40 hover:from-orange-400 hover:to-orange-500 transition-all active:scale-[0.98] disabled:opacity-50 text-sm uppercase tracking-widest"
              >
                {loading ? "Updating..." : "Update Password"}
              </button>
            </form>
          ) : null}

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

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-orange-500/20 border-t-orange-500 rounded-full animate-spin" />
        </div>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}
