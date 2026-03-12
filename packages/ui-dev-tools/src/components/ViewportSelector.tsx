"use client";

interface ViewportSelectorProps {
  /** Current viewport */
  viewport: "mobile" | "tablet" | "desktop";
  /** Callback when viewport changes */
  onViewportChange: (viewport: "mobile" | "tablet" | "desktop") => void;
}

const VIEWPORTS = [
  { id: "mobile" as const, label: "📱", title: "Mobile (375px)" },
  { id: "tablet" as const, label: "💻", title: "Tablet (768px)" },
  { id: "desktop" as const, label: "🖥️", title: "Desktop (100%)" },
];

/**
 * Viewport size selector for responsive previews
 */
export function ViewportSelector({
  viewport,
  onViewportChange,
}: ViewportSelectorProps) {
  return (
    <div className="flex items-center gap-1 p-1 bg-muted rounded-lg">
      {VIEWPORTS.map(({ id, label, title }) => (
        <button
          key={id}
          onClick={() => onViewportChange(id)}
          title={title}
          className={`p-2 rounded-md transition-colors ${
            viewport === id
              ? "bg-background shadow-sm"
              : "hover:bg-background/50"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
