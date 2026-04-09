"use client";

import * as React from "react";

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
};

export function Button({ className = "", variant = "primary", ...props }: Props) {
  const base =
    "inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold transition-all active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none";
  const styles =
    variant === "primary"
      ? "bg-gradient-to-r from-orange-500 to-orange-600 text-white hover:from-orange-400 hover:to-orange-500 shadow-lg shadow-orange-500/20"
      : variant === "secondary"
        ? "bg-[#1a1a1a] text-gray-300 border border-[#2a2a2a] hover:border-orange-500/30 hover:text-white"
        : "bg-transparent text-gray-400 hover:bg-[#1a1a1a] hover:text-white";

  return <button className={`${base} ${styles} ${className}`} {...props} />;
}
