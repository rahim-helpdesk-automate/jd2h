"use client";

interface IntakeSliderProps {
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step: number;
  labels?: string[];
}

export function IntakeSlider({ value, onChange, min, max, step, labels }: IntakeSliderProps) {
  const current = value || min;
  return (
    <div className="space-y-6 px-2">
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={current}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-2 bg-slate-200 rounded-full appearance-none cursor-pointer accent-amber-500"
      />
      {labels && (
        <div className="flex justify-between text-xs text-muted-foreground">
          {labels.map((l) => (
            <span key={l}>{l}</span>
          ))}
        </div>
      )}
      <div className="text-center text-lg font-bold text-amber-600">
        {current} hrs/week
      </div>
    </div>
  );
}
