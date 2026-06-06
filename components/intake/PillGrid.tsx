"use client";

import { cn } from "@/lib/utils";

interface PillGridProps {
  options: string[];
  selected: string[];
  onChange: (values: string[]) => void;
}

export function PillGrid({ options, selected, onChange }: PillGridProps) {
  function toggle(opt: string) {
    if (selected.includes(opt)) {
      onChange(selected.filter((s) => s !== opt));
    } else {
      onChange([...selected, opt]);
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => (
        <button
          key={opt}
          onClick={() => toggle(opt)}
          className={cn(
            "px-4 py-2 rounded-full text-sm font-medium border-2 transition-all duration-150",
            selected.includes(opt)
              ? "border-amber-500 bg-amber-50 text-amber-900"
              : "border-slate-200 bg-white hover:border-slate-300 text-slate-600"
          )}
        >
          {opt}
        </button>
      ))}
    </div>
  );
}
