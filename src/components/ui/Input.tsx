import { cn } from "@/lib/utils/cn";
import type { InputHTMLAttributes } from "react";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export function Input({
  label,
  hint,
  error,
  className,
  id,
  ...props
}: InputProps) {
  const inputId = id ?? props.name;

  return (
    <label className="flex w-full flex-col gap-1.5 text-sm text-slate-700">
      {label ? <span className="font-medium text-slate-800">{label}</span> : null}
      <input
        id={inputId}
        className={cn(
          "min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-base text-slate-900",
          "placeholder:text-slate-400",
          "focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30",
          error && "border-rose-400 focus:border-rose-500 focus:ring-rose-500/30",
          className,
        )}
        {...props}
      />
      {error ? <span className="text-xs text-rose-600">{error}</span> : null}
      {!error && hint ? <span className="text-xs text-slate-500">{hint}</span> : null}
    </label>
  );
}
