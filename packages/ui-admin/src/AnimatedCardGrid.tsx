"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

interface AnimatedCardGridProps {
  children: ReactNode;
  /** CSS grid classes (default: responsive 3-col) */
  className?: string;
  /** Delay between each card animation in ms */
  staggerMs?: number;
}

export function AnimatedCardGrid({
  children,
  className = "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4",
  staggerMs = 75,
}: AnimatedCardGridProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={className}>
      {Array.isArray(children)
        ? children.map((child, i) => (
            <div
              key={i}
              className="will-change-[opacity,transform]"
              style={{
                opacity: visible ? 1 : 0,
                transform: visible ? "translateY(0)" : "translateY(12px)",
                transition: `opacity 0.4s ease-out ${i * staggerMs}ms, transform 0.4s ease-out ${i * staggerMs}ms`,
              }}
            >
              {child}
            </div>
          ))
        : children}
    </div>
  );
}
