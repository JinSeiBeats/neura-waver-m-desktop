"use client";

import * as React from "react";

export interface FloatingHeaderProps {
  appName: string;
  appDescription?: string;
  currentPort?: number;
  /** Controlled dark mode state */
  isDark?: boolean;
  /** Callback when dark mode is toggled */
  onDarkModeToggle?: () => void;
}

interface NavItem {
  href: string;
  label: string;
  port: number;
  icon: React.ReactNode;
}

const GridIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
  </svg>
);

const PaletteIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
  </svg>
);

const LayoutIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
  </svg>
);

const HomeIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
  </svg>
);

const MoonIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
  </svg>
);

const SunIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
  </svg>
);

const SparklesIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
  </svg>
);

const NAV_ITEMS: NavItem[] = [
  { href: "http://localhost:3006", label: "Design Hub", port: 3006, icon: <HomeIcon /> },
  { href: "http://localhost:3001", label: "Playground", port: 3001, icon: <GridIcon /> },
  { href: "http://localhost:3002", label: "Theme Studio", port: 3002, icon: <PaletteIcon /> },
  { href: "http://localhost:3003", label: "Layout Builder", port: 3003, icon: <LayoutIcon /> },
  { href: "http://localhost:3007", label: "UI Generator", port: 3007, icon: <SparklesIcon /> },
];

export function FloatingHeader({
  appName,
  appDescription,
  currentPort,
  isDark: controlledIsDark,
  onDarkModeToggle,
}: FloatingHeaderProps) {
  const [internalIsDark, setInternalIsDark] = React.useState(false);

  // Use controlled state if provided, otherwise use internal state
  const isControlled = controlledIsDark !== undefined;
  const isDark = isControlled ? controlledIsDark : internalIsDark;

  React.useEffect(() => {
    // Only sync with DOM if uncontrolled
    if (!isControlled) {
      const isDarkMode = document.documentElement.classList.contains("dark");
      setInternalIsDark(isDarkMode);
    }
  }, [isControlled]);

  const toggleTheme = () => {
    if (onDarkModeToggle) {
      // Controlled mode - let parent handle the toggle
      onDarkModeToggle();
    } else {
      // Uncontrolled mode - manage internally
      const newIsDark = !internalIsDark;
      setInternalIsDark(newIsDark);
      if (newIsDark) {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    }
  };

  return (
    <header className="flex items-center justify-between px-4 py-2 rounded-2xl bg-card/95 backdrop-blur-xl border border-primary/20 shadow-lg">
      {/* Logo / App Name */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-md">
          <span className="text-primary-foreground font-bold text-xs">MW</span>
        </div>
        <div>
          <h1 className="font-semibold text-sm text-foreground">{appName}</h1>
          {appDescription && (
            <p className="text-[10px] text-muted-foreground">{appDescription}</p>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex items-center gap-0.5">
        {NAV_ITEMS.map((item) => {
          const isActive = currentPort === item.port;
          return (
            <a
              key={item.href}
              href={item.href}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                isActive
                  ? "bg-primary text-primary-foreground shadow-md"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent"
              }`}
            >
              {item.icon}
              <span className="hidden md:inline">{item.label}</span>
            </a>
          );
        })}
      </nav>

      {/* Theme Toggle */}
      <button
        onClick={toggleTheme}
        className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
        aria-label="Toggle theme"
      >
        {isDark ? <SunIcon /> : <MoonIcon />}
      </button>
    </header>
  );
}
