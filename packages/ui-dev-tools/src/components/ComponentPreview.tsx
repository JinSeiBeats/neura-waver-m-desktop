"use client";

interface ComponentPreviewProps {
  /** Custom CSS variables to apply */
  themeVars?: Record<string, string>;
  /** Additional className */
  className?: string;
}

/**
 * Preview common UI components with current theme
 */
export function ComponentPreview({ themeVars, className }: ComponentPreviewProps) {
  const style = themeVars as React.CSSProperties;

  return (
    <div className={className} style={style}>
      <div className="space-y-8">
        <h2 className="text-lg font-semibold">Component Preview</h2>

        {/* Buttons */}
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-muted-foreground">Buttons</h3>
          <div className="flex flex-wrap gap-3">
            <button className="inline-flex items-center justify-center rounded-md text-sm font-medium h-10 px-4 py-2 bg-primary text-primary-foreground hover:opacity-90 transition-opacity">
              Primary
            </button>
            <button className="inline-flex items-center justify-center rounded-md text-sm font-medium h-10 px-4 py-2 bg-secondary text-secondary-foreground hover:opacity-90 transition-opacity">
              Secondary
            </button>
            <button className="inline-flex items-center justify-center rounded-md text-sm font-medium h-10 px-4 py-2 bg-destructive text-destructive-foreground hover:opacity-90 transition-opacity">
              Destructive
            </button>
            <button className="inline-flex items-center justify-center rounded-md text-sm font-medium h-10 px-4 py-2 border hover:bg-accent transition-colors">
              Outline
            </button>
          </div>
        </div>

        {/* Badges */}
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-muted-foreground">Badges</h3>
          <div className="flex flex-wrap gap-2">
            <span className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold border-transparent bg-primary text-primary-foreground">
              Primary
            </span>
            <span className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold border-transparent bg-secondary text-secondary-foreground">
              Secondary
            </span>
            <span className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold border-transparent bg-destructive text-destructive-foreground">
              Destructive
            </span>
          </div>
        </div>

        {/* Cards */}
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-muted-foreground">Cards</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-lg border bg-card text-card-foreground shadow-sm p-6">
              <h4 className="font-semibold leading-none tracking-tight">Card Title</h4>
              <p className="text-sm text-muted-foreground mt-2">
                Card description text here.
              </p>
            </div>
          </div>
        </div>

        {/* Form elements */}
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-muted-foreground">Form Elements</h3>
          <div className="max-w-sm space-y-4">
            <input
              type="text"
              placeholder="Enter text..."
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground"
            />
          </div>
        </div>

        {/* Text styles */}
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-muted-foreground">Typography</h3>
          <div className="space-y-2">
            <p className="text-foreground">Foreground text</p>
            <p className="text-muted-foreground">Muted text</p>
            <p className="text-primary">Primary text</p>
            <p className="text-destructive">Destructive text</p>
          </div>
        </div>
      </div>
    </div>
  );
}
