export const DASHBOARD_PERIODS = ["hour", "day", "week", "month", "quarter", "year"] as const;
export type DashboardPeriod = (typeof DASHBOARD_PERIODS)[number];

export function isValidPeriod(value: string | undefined): value is DashboardPeriod {
  return DASHBOARD_PERIODS.includes(value as DashboardPeriod);
}

export function getPeriodStart(period: DashboardPeriod): Date {
  const now = new Date();
  switch (period) {
    case "hour":
      return new Date(now.getTime() - 60 * 60 * 1000);
    case "day": {
      const dayStart = new Date(now);
      dayStart.setUTCHours(0, 0, 0, 0);
      return dayStart;
    }
    case "week":
      return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    case "month":
      return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    case "quarter":
      return new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    case "year":
      return new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
  }
}

export type Granularity = "hourly" | "daily" | "weekly";

export function getGranularity(period: DashboardPeriod): Granularity {
  switch (period) {
    case "hour":
      return "hourly";
    case "day":
    case "week":
    case "month":
      return "daily";
    case "quarter":
    case "year":
      return "weekly";
  }
}
