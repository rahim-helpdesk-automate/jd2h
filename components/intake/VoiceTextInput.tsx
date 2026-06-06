"use client";

interface VoiceTextInputProps {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  empathyPrompt?: string;
}

export function VoiceTextInput({ value, onChange, placeholder, empathyPrompt }: VoiceTextInputProps) {
  return (
    <div className="space-y-3">
      {empathyPrompt && (
        <p className="text-sm text-amber-700 bg-amber-50 border border-amber-100 rounded-xl px-4 py-3 italic">
          💬 {empathyPrompt}
        </p>
      )}
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={5}
        className="w-full rounded-2xl border-2 border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-amber-400 resize-none transition-colors"
      />
    </div>
  );
}
