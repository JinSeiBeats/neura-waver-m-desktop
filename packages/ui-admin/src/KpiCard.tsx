"use client";

import Link from "next/link";
import { CountUpNumber } from "./CountUpNumber";
import { Sparkline } from "./Sparkline";

interface KpiCardProps {
  title: string;
  value: number;
  subtext: string;
  icon: React.ReactNode;
  iconBgColor: string;
  sparklineData?: number[];
  sparklineColor?: string;
  href?: string;
}

export function KpiCard({
  title,
  value,
  subtext,
  icon,
  iconBgColor,
  sparklineData,
  sparklineColor,
  href,
}: KpiCardProps) {
  const cardClassName = `bg-white dark:bg-primary-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-primary-700 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500 ${
    href ? "cursor-pointer hover:shadow-md hover:border-gray-200 dark:hover:border-primary-600" : ""
  }`;

  const content = (
    <div className="flex items-start justify-between">
      <div className="flex-1 min-w-0">
        <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">{title}</p>
        <div className="flex items-baseline gap-3 mt-1">
          <CountUpNumber
            value={value}
            className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight"
          />
          {sparklineData && sparklineData.length >= 2 && (
            <Sparkline
              data={sparklineData}
              width={72}
              height={24}
              color={sparklineColor ?? "#9ca3af"}
              className="flex-shrink-0 opacity-80"
            />
          )}
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5">{subtext}</p>
      </div>
      <div className={`${iconBgColor} p-3 rounded-lg flex-shrink-0 ml-3`}>
        {icon}
      </div>
    </div>
  );

  if (href) {
    return (
      <Link href={href} className={cardClassName}>
        {content}
      </Link>
    );
  }

  return <div className={cardClassName}>{content}</div>;
}
