"use client";

import * as React from "react";

type Option<T extends string> = { value: T; label: string };

export function Segmented<T extends string>({
  value,
  onChange,
  options,
  className = "",
}: {
  value: T;
  onChange: (v: T) => void;
  options: Option<T>[];
  className?: string;
}) {
  return (
    <div className={`inline-flex rounded-xl bg-zinc-100 p-1 ${className}`}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            onClick={() => onChange(o.value)}
            className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
              active ? "bg-white shadow-sm" : "text-zinc-600 hover:text-zinc-900"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

