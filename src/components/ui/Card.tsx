import * as React from "react";

export function Card({
  className = "",
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`rounded-2xl border border-[#2a2a2a] bg-gradient-to-br from-[#1a1a1a] to-[#0f0f0f] shadow-lg ${className}`}
      {...props}
    />
  );
}
