import { type ClassValue, clsx } from "clsx";

/**
 * Merge Tailwind CSS class names with clsx.
 * Drop-in replacement for the `cn` helper found in every finder repo.
 */
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}
