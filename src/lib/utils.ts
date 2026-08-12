import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format CGPA to 2 decimal places for display */
export function formatCgpa(value: number | string | null | undefined, fallback = "N/A"): string {
  if (value === null || value === undefined || value === "") return fallback;
  const num = typeof value === "string" ? parseFloat(value) : value;
  if (Number.isNaN(num)) return fallback;
  return num.toFixed(2);
}

/** Debounce rapid calls (e.g. socket badge refresh) to avoid UI thread + network storms */
export function debounce<T extends (...args: unknown[]) => void>(fn: T, ms: number): T {
  let timer: ReturnType<typeof setTimeout> | null = null;
  return ((...args: unknown[]) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  }) as T;
}
