"use client";

import { useEffect, useRef, useState } from "react";

interface ProgressRingProps {
  /** Value from 0 to 100 */
  value: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  trackColor?: string;
  label?: string;
  className?: string;
}

export function ProgressRing({
  value,
  size = 48,
  strokeWidth = 4,
  color = "var(--color-accent-500, #f97316)",
  trackColor = "var(--color-gray-200, #e5e7eb)",
  label,
  className,
}: ProgressRingProps) {
  const ref = useRef<SVGSVGElement>(null);
  const [animatedValue, setAnimatedValue] = useState(0);
  const hasAnimated = useRef(false);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animatedValue / 100) * circumference;

  useEffect(() => {
    const el = ref.current;
    if (!el || hasAnimated.current) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setAnimatedValue(Math.min(Math.max(value, 0), 100));
      hasAnimated.current = true;
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;
          observer.unobserve(el);

          const clamped = Math.min(Math.max(value, 0), 100);
          const start = performance.now();
          const duration = 800;
          const animate = (now: number) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setAnimatedValue(eased * clamped);
            if (progress < 1) requestAnimationFrame(animate);
          };
          requestAnimationFrame(animate);
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [value]);

  return (
    <div className={`inline-flex flex-col items-center ${className ?? ""}`}>
      <svg
        ref={ref}
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        aria-label={label ? `${label}: ${Math.round(value)}%` : `${Math.round(value)}%`}
        role="img"
      >
        {/* Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
          className="dark:opacity-20"
        />
        {/* Progress */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: "stroke-dashoffset 0.1s ease-out" }}
        />
        {/* Center text */}
        <text
          x="50%"
          y="50%"
          textAnchor="middle"
          dominantBaseline="central"
          className="fill-gray-700 dark:fill-gray-300"
          fontSize={size * 0.22}
          fontWeight="600"
        >
          {Math.round(animatedValue)}%
        </text>
      </svg>
      {label && (
        <span className="text-xs text-gray-500 dark:text-gray-400 mt-1">{label}</span>
      )}
    </div>
  );
}
