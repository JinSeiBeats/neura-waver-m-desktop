"use client";

import { useState, useRef, useEffect } from "react";
import { useTranslations } from "next-intl";
import { ChevronDown } from "lucide-react";

/* ─── Actual logos from each app's Logo.tsx ─── */

function FilamentFinderLogo({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="16" cy="16" r="13" stroke="currentColor" strokeWidth="2" fill="none" />
      <circle cx="16" cy="16" r="5" fill="currentColor" />
      <path d="M4 16h9M19 16h9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="4" cy="16" r="2" fill="currentColor" opacity="0.7" />
      <path d="M8 12c2-2 6-2 8 0M8 20c2 2 6 2 8 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.5" />
    </svg>
  );
}

function MachineFinderLogo({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="5" y="4" width="2.5" height="24" rx="1" fill="currentColor" />
      <rect x="24.5" y="4" width="2.5" height="24" rx="1" fill="currentColor" />
      <rect x="5" y="4" width="22" height="2.5" rx="1" fill="currentColor" />
      <rect x="8" y="10" width="16" height="2" rx="0.5" fill="currentColor" opacity="0.7" />
      <path d="M15 12v4l1 2 1-2v-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.8" />
      <rect x="8" y="24" width="16" height="2.5" rx="1" fill="currentColor" />
      <rect x="12" y="20" width="8" height="4" rx="0.5" fill="currentColor" opacity="0.6" />
      <circle cx="27" cy="6" r="1.5" fill="currentColor" opacity="0.7" />
    </svg>
  );
}

function FinderFinderLogo({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="13" cy="13" r="9" stroke="currentColor" strokeWidth="2.5" fill="none" />
      <line x1="20" y1="20" x2="28" y2="28" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <line x1="8" y1="13" x2="18" y2="13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
      <line x1="13" y1="8" x2="13" y2="18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
      <circle cx="13" cy="13" r="2" fill="currentColor" />
    </svg>
  );
}

function ResinFinderLogo({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M16 3L26 13V22C26 25.3137 23.3137 28 20 28H12C8.68629 28 6 25.3137 6 22V13L16 3Z" stroke="currentColor" strokeWidth="2" fill="none" />
      <path d="M10 16C10 16 12 20 16 20C20 20 22 16 22 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
      <circle cx="16" cy="12" r="2" fill="currentColor" opacity="0.7" />
    </svg>
  );
}

/* ─── App URLs (auto-detect dev environment from hostname) ─── */

const DEV_SERVICE_MAP: Record<string, string> = {
  filamentfinder: "filament-finder",
  machinefinder: "machine-finder",
  finderfinder: "finder-finder",
  resinfinder: "resin-finder",
};

const PROD_URLS: Record<string, string> = {
  filamentfinder: "https://www.filamentfinder.org",
  machinefinder: "https://www.machinefinder.org",
  finderfinder: "https://www.finderfinder.org",
  resinfinder: "https://www.resinfinder.org",
};

function getAppUrl(key: string, isDev: boolean): string {
  if (isDev) {
    return `https://${DEV_SERVICE_MAP[key]}-dev.up.railway.app`;
  }
  return PROD_URLS[key];
}

function useIsDev(): boolean {
  const [isDev, setIsDev] = useState(false);
  useEffect(() => {
    setIsDev(window.location.hostname.endsWith("-dev.up.railway.app"));
  }, []);
  return isDev;
}

/* ─── App definitions with actual branding ─── */

const FINDER_APPS = [
  {
    key: "filamentfinder" as const,
    url: PROD_URLS.filamentfinder,
    Logo: FilamentFinderLogo,
    prefix: "Filament",
    subtitle: "3D Printing Community",
    logoBg: "from-cyan-600 via-cyan-500 to-orange-500",
    hoverBg: "hover:bg-cyan-50/80 dark:hover:bg-cyan-950/30",
    finderGradient: "from-cyan-500 to-orange-500",
    prefixHover: "group-hover/app:text-transparent group-hover/app:bg-clip-text group-hover/app:bg-gradient-to-r group-hover/app:from-cyan-400 group-hover/app:via-orange-400 group-hover/app:to-cyan-500",
  },
  {
    key: "machinefinder" as const,
    url: PROD_URLS.machinefinder,
    Logo: MachineFinderLogo,
    prefix: "Machine",
    subtitle: "Maker Machine Comparison",
    logoBg: "from-blue-600 via-blue-500 to-red-500",
    hoverBg: "hover:bg-blue-50/80 dark:hover:bg-blue-950/30",
    finderGradient: "from-blue-500 to-red-500",
    prefixHover: "group-hover/app:text-transparent group-hover/app:bg-clip-text group-hover/app:bg-gradient-to-r group-hover/app:from-blue-400 group-hover/app:via-red-400 group-hover/app:to-blue-500",
  },
  {
    key: "finderfinder" as const,
    url: PROD_URLS.finderfinder,
    Logo: FinderFinderLogo,
    prefix: "Finder",
    subtitle: "Maker Ecosystem Hub",
    logoBg: "from-violet-600 via-violet-500 to-orange-500",
    hoverBg: "hover:bg-violet-50/80 dark:hover:bg-violet-950/30",
    finderGradient: "from-violet-500 to-orange-500",
    prefixHover: "group-hover/app:text-transparent group-hover/app:bg-clip-text group-hover/app:bg-gradient-to-r group-hover/app:from-violet-400 group-hover/app:via-orange-400 group-hover/app:to-violet-500",
  },
  {
    key: "resinfinder" as const,
    url: PROD_URLS.resinfinder,
    Logo: ResinFinderLogo,
    prefix: "Resin",
    subtitle: "Resin Printers & Materials",
    logoBg: "from-indigo-600 via-indigo-500 to-violet-500",
    hoverBg: "hover:bg-indigo-50/80 dark:hover:bg-indigo-950/30",
    finderGradient: "from-indigo-500 to-violet-500",
    prefixHover: "group-hover/app:text-transparent group-hover/app:bg-clip-text group-hover/app:bg-gradient-to-r group-hover/app:from-indigo-400 group-hover/app:via-violet-400 group-hover/app:to-indigo-500",
  },
];

/* ─── Component ─── */

interface AppSwitcherProps {
  currentApp: "filamentfinder" | "machinefinder" | "finderfinder" | "resinfinder";
  children: React.ReactNode;
}

export function AppSwitcher({ currentApp, children }: AppSwitcherProps) {
  const t = useTranslations("appSwitcher");
  const isDev = useIsDev();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setIsOpen(true);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => setIsOpen(false), 200);
  };

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const otherApps = FINDER_APPS.filter((app) => app.key !== currentApp);

  return (
    <div
      ref={containerRef}
      className="relative"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div className="flex items-center gap-1">
        {children}
        <ChevronDown
          className={`h-3.5 w-3.5 text-gray-400 dark:text-gray-500 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
        />
      </div>

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-80 rounded-xl border border-gray-200 bg-white/95 backdrop-blur-sm py-2 shadow-2xl dark:border-gray-700 dark:bg-gray-900/95 z-50">
          <div className="px-4 py-2 border-b border-gray-100 dark:border-gray-800">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-400 dark:text-gray-500">
              {t("switchTo")}
            </p>
          </div>

          {otherApps.map((app) => {
            const inner = (
              <div className="group/app flex items-center gap-3">
                {/* Logo with glow effect on hover — matches header style */}
                <div className="relative shrink-0">
                  <div
                    className={`absolute -inset-0.5 rounded-xl bg-gradient-to-r ${app.logoBg} opacity-0 group-hover/app:opacity-60 blur-sm transition-all duration-500`}
                  />
                  <div
                    className={`relative bg-gradient-to-br ${app.logoBg} p-2 rounded-xl transition-all duration-300 ease-out group-hover/app:scale-110 group-hover/app:rotate-3 shadow-md ring-1 ring-white/20`}
                  >
                    <app.Logo className="h-5 w-5 text-white drop-shadow-sm" />
                  </div>
                </div>

                {/* Brand name — prefix in gray, "Finder" in gradient, prefix goes gradient on hover */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[15px] font-bold leading-tight tracking-tight">
                      <span
                        className={`text-gray-900 dark:text-white transition-all duration-300 ${app.prefixHover}`}
                      >
                        {app.prefix}
                      </span>
                      <span
                        className={`bg-gradient-to-r ${app.finderGradient} bg-clip-text text-transparent font-extrabold`}
                      >
                        Finder
                      </span>
                    </span>

                  </div>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate mt-0.5">
                    {app.subtitle}
                  </p>
                </div>
              </div>
            );

            const resolvedUrl = getAppUrl(app.key, isDev);

            if (!resolvedUrl) {
              return (
                <div key={app.key} className="px-4 py-3 opacity-50 cursor-default">
                  {inner}
                </div>
              );
            }

            return (
              <a
                key={app.key}
                href={resolvedUrl}
                className={`block px-4 py-3 transition-colors ${app.hoverBg}`}
              >
                {inner}
              </a>
            );
          })}

          <div className="border-t border-gray-100 dark:border-gray-800 mt-1 pt-1">
            <a
              href={getAppUrl("finderfinder", isDev)}
              className="flex items-center gap-3 px-4 py-2.5 text-xs text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
            >
              {t("viewAll")}
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
