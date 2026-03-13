"use client";

import { useState, useMemo } from "react";
import { cn } from "./utils";

// ============================================================
// Types
// ============================================================

export interface CalendarPromotion {
  id: number;
  name: string;
  type: string;
  status: string;
  startDate: string;
  endDate: string;
  partnerName?: string | null;
  campaignName?: string | null;
  promoCode?: string | null;
  discountValue?: string | null;
}

export interface PromotionCalendarProps {
  promotions: CalendarPromotion[];
  onPromotionClick?: (id: number) => void;
  labels: {
    title: string;
    noPromotions: string;
    today: string;
    planned: string;
    active: string;
    completed: string;
    prevMonth: string;
    nextMonth: string;
  };
}

// ============================================================
// Colors
// ============================================================

const PROMO_STATUS_COLORS: Record<string, string> = {
  planned: "bg-blue-100 border-blue-300 text-blue-800",
  active: "bg-green-100 border-green-300 text-green-800",
  completed: "bg-gray-100 border-gray-300 text-gray-600",
  cancelled: "bg-red-100 border-red-300 text-red-600",
};

const PROMO_TYPE_COLORS: Record<string, string> = {
  seasonal: "bg-orange-50",
  flash_sale: "bg-red-50",
  coupon: "bg-purple-50",
  product_launch: "bg-blue-50",
  holiday: "bg-emerald-50",
  custom: "bg-gray-50",
};

// ============================================================
// Component
// ============================================================

export function PromotionCalendar({
  promotions,
  onPromotionClick,
  labels,
}: PromotionCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const daysInMonth = new Date(
    currentMonth.getFullYear(),
    currentMonth.getMonth() + 1,
    0,
  ).getDate();

  const firstDayOfWeek = currentMonth.getDay(); // 0 = Sunday

  const days = useMemo(() => {
    const result: Array<{
      date: Date;
      dayOfMonth: number;
      promos: CalendarPromotion[];
      isToday: boolean;
    }> = [];

    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(
        currentMonth.getFullYear(),
        currentMonth.getMonth(),
        d,
      );

      const dateStr = date.toISOString().slice(0, 10);

      const dayPromos = promotions.filter((p) => {
        return p.startDate <= dateStr && p.endDate >= dateStr;
      });

      result.push({
        date,
        dayOfMonth: d,
        promos: dayPromos,
        isToday: date.getTime() === today.getTime(),
      });
    }

    return result;
  }, [currentMonth, promotions, daysInMonth, today]);

  const prevMonth = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1),
    );
  };

  const nextMonth = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1),
    );
  };

  const monthLabel = currentMonth.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <div className="rounded-lg border border-gray-200 bg-white">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
        <h3 className="text-sm font-semibold text-gray-900">{labels.title}</h3>
        <div className="flex items-center gap-2">
          <button
            onClick={prevMonth}
            className="rounded-md px-2 py-1 text-xs text-gray-600 hover:bg-gray-100"
            aria-label={labels.prevMonth}
          >
            &larr;
          </button>
          <span className="text-sm font-medium text-gray-700">{monthLabel}</span>
          <button
            onClick={nextMonth}
            className="rounded-md px-2 py-1 text-xs text-gray-600 hover:bg-gray-100"
            aria-label={labels.nextMonth}
          >
            &rarr;
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 border-b border-gray-100 px-4 py-2">
        <span className="flex items-center gap-1 text-[10px] text-gray-500">
          <span className="h-2 w-2 rounded-full bg-blue-400" /> {labels.planned}
        </span>
        <span className="flex items-center gap-1 text-[10px] text-gray-500">
          <span className="h-2 w-2 rounded-full bg-green-400" /> {labels.active}
        </span>
        <span className="flex items-center gap-1 text-[10px] text-gray-500">
          <span className="h-2 w-2 rounded-full bg-gray-400" /> {labels.completed}
        </span>
      </div>

      {/* Calendar grid */}
      <div className="p-2">
        {/* Week day headers */}
        <div className="grid grid-cols-7 gap-px">
          {weekDays.map((day) => (
            <div
              key={day}
              className="py-1 text-center text-[10px] font-medium text-gray-500"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Day cells */}
        <div className="grid grid-cols-7 gap-px">
          {/* Empty cells before first day */}
          {Array.from({ length: firstDayOfWeek }).map((_, i) => (
            <div key={`empty-${i}`} className="min-h-[4rem] p-1" />
          ))}

          {days.map(({ dayOfMonth, promos, isToday }) => (
            <div
              key={dayOfMonth}
              className={cn(
                "min-h-[4rem] rounded-md p-1",
                isToday && "ring-2 ring-primary-500 ring-offset-1",
              )}
            >
              <span
                className={cn(
                  "mb-0.5 block text-right text-[10px]",
                  isToday ? "font-bold text-primary-600" : "text-gray-500",
                )}
              >
                {dayOfMonth}
              </span>
              <div className="space-y-0.5">
                {promos.slice(0, 3).map((promo) => (
                  <button
                    key={promo.id}
                    onClick={() => onPromotionClick?.(promo.id)}
                    className={cn(
                      "block w-full truncate rounded border px-1 py-0.5 text-left text-[9px] font-medium",
                      PROMO_STATUS_COLORS[promo.status] ?? PROMO_STATUS_COLORS.planned,
                    )}
                    title={`${promo.name} (${promo.type})`}
                  >
                    {promo.name}
                  </button>
                ))}
                {promos.length > 3 && (
                  <span className="text-[9px] text-gray-400">
                    +{promos.length - 3}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
