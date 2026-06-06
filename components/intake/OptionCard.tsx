"use client";

import { cn } from "@/lib/utils";

interface OptionCardProps {
  label: string;
  selected: boolean;
  onClick: () => void;
}

export function OptionCard({ label, selected, onClick }: OptionCardProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full text-left p-5 rounded-2xl border-2 transition-all duration-150 text-sm font-medium leading-snug",
        selected
          ? "border-amber-500 bg-amber-50 text-amber-900 shadow-sm"
          : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 text-slate-700"
      )}
    >
      {label}
    </button>
  );
}
