"use client";

import { ChevronRight } from "lucide-react";
import { cn } from "../../lib/utils";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
  /** Optional custom link component (e.g., Next.js Link). Defaults to <a>. */
  LinkComponent?: React.ComponentType<{ href: string; className?: string; children: React.ReactNode }>;
}

export function Breadcrumbs({ items, className, LinkComponent }: BreadcrumbsProps) {
  const Link = LinkComponent ?? (({ href, className, children }: { href: string; className?: string; children: React.ReactNode }) => (
    <a href={href} className={className}>{children}</a>
  ));

  return (
    <nav className={cn("flex items-center gap-1 text-sm", className)}>
      {items.map((item, i) => (
        <span key={i} className="flex items-center gap-1">
          {i > 0 && <ChevronRight size={14} className="text-[var(--color-text-muted)]" />}
          {item.href ? (
            <Link href={item.href} className="text-[var(--color-text-muted)] hover:text-[var(--color-text)]">
              {item.label}
            </Link>
          ) : (
            <span className="text-[var(--color-text)] font-medium">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
