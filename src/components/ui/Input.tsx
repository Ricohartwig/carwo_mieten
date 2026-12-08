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
    <label className="flex w-full flex-col gap-1.5 text-[15px] text-slate-700">
      {label ? <span className="font-medium text-carwo-ink">{label}</span> : null}
      <input
        id={inputId}
        className={cn(
          "min-h-12 w-full rounded-2xl border border-carwo-border bg-white px-4 text-base text-carwo-ink",
          "placeholder:text-slate-400",
          "focus:border-carwo-yellow focus:outline-none focus:ring-2 focus:ring-carwo-yellow/35",
          error && "border-carwo-danger focus:border-carwo-danger focus:ring-carwo-danger/30",
          className,
        )}
        {...props}
      />
      {error ? <span className="text-xs text-carwo-danger">{error}</span> : null}
      {!error && hint ? <span className="text-xs text-slate-500">{hint}</span> : null}
    </label>
  );
}
