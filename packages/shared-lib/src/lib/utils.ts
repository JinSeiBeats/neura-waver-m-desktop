import { type ClassValue, clsx } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function getDisplayName(
  product: { name: string; nameEn?: string | null },
  locale: string
): string {
  return locale === "en" && product.nameEn ? product.nameEn : product.name;
}

export function formatPrice(priceInCents: number, locale = "de-DE"): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "EUR",
  }).format(priceInCents / 100);
}

export function formatDate(date: Date | number, locale = "de-DE"): string {
  const d = typeof date === "number" ? new Date(date * 1000) : date;
  return new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(d);
}

export function formatRelativeTime(date: Date | number, locale = "de-DE"): string {
  const d = typeof date === "number" ? new Date(date * 1000) : date;
  const now = new Date();
  const diff = now.getTime() - d.getTime();

  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });

  if (minutes < 1) return locale === "de-DE" ? "gerade eben" : "just now";
  if (minutes < 60) return rtf.format(-minutes, "minute");
  if (hours < 24) return rtf.format(-hours, "hour");
  if (days < 7) return rtf.format(-days, "day");

  return formatDate(d, locale);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[äÄ]/g, "ae")
    .replace(/[öÖ]/g, "oe")
    .replace(/[üÜ]/g, "ue")
    .replace(/ß/g, "ss")
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.slice(0, length).trim() + "...";
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function getMaterialColor(material: string): string {
  const colors: Record<string, string> = {
    PLA: "bg-green-100 text-green-800",
    PETG: "bg-blue-100 text-blue-800",
    ABS: "bg-red-100 text-red-800",
    ASA: "bg-orange-100 text-orange-800",
    TPU: "bg-purple-100 text-purple-800",
    NYLON: "bg-cyan-100 text-cyan-800",
    PC: "bg-gray-100 text-gray-800",
    PVA: "bg-yellow-100 text-yellow-800",
    HIPS: "bg-pink-100 text-pink-800",
    CF: "bg-slate-100 text-slate-800",
    WOOD: "bg-amber-100 text-amber-800",
    METAL: "bg-zinc-100 text-zinc-800",
    OTHER: "bg-gray-100 text-gray-600",
  };

  return colors[material] || colors.OTHER!;
}

export function getFinderStatusColor(status: string): string {
  const colors: Record<string, string> = {
    active: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
    coming_soon: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
    beta: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
    archived: "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400",
  };
  return colors[status] || colors.archived!;
}
