import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merge Tailwind class strings with conflict resolution.
 *
 * Used by every shadcn-style component in `components/ui/*` so
 * caller-provided `className` props can override defaults without
 * stomping on token-driven base styles.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
