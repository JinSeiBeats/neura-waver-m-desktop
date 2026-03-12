"use client";

interface PropDefinition {
  name: string;
  type: string;
  defaultValue?: unknown;
  options?: string[];
  description?: string;
}

interface PropsPanelProps {
  /** Prop definitions */
  props: PropDefinition[];
  /** Current values */
  values: Record<string, unknown>;
  /** Callback when prop changes */
  onChange: (name: string, value: unknown) => void;
  /** Title */
  title?: string;
}

/**
 * Interactive props editor panel
 */
export function PropsPanel({ props, values, onChange, title = "Props" }: PropsPanelProps) {
  const renderInput = (prop: PropDefinition) => {
    const value = values[prop.name];

    // Select for options
    if (prop.options && prop.options.length > 0) {
      return (
        <select
          value={String(value)}
          onChange={(e) => onChange(prop.name, e.target.value)}
          className="w-full px-3 py-2 border rounded-md bg-background text-sm"
        >
          {prop.options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      );
    }

    // Boolean toggle
    if (prop.type === "boolean") {
      return (
        <button
          onClick={() => onChange(prop.name, !value)}
          className={`w-12 h-6 rounded-full transition-colors ${
            value ? "bg-primary" : "bg-muted"
          }`}
        >
          <div
            className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
              value ? "translate-x-6" : "translate-x-0.5"
            }`}
          />
        </button>
      );
    }

    // Text input for strings
    if (prop.type === "string" || prop.type.includes("ReactNode")) {
      return (
        <input
          type="text"
          value={String(value || "")}
          onChange={(e) => onChange(prop.name, e.target.value)}
          className="w-full px-3 py-2 border rounded-md bg-background text-sm"
          placeholder={`Enter ${prop.name}...`}
        />
      );
    }

    // Number input
    if (prop.type === "number") {
      return (
        <input
          type="number"
          value={Number(value) || 0}
          onChange={(e) => onChange(prop.name, Number(e.target.value))}
          className="w-full px-3 py-2 border rounded-md bg-background text-sm"
        />
      );
    }

    // Default: text input
    return (
      <input
        type="text"
        value={String(value || "")}
        onChange={(e) => onChange(prop.name, e.target.value)}
        className="w-full px-3 py-2 border rounded-md bg-background text-sm"
      />
    );
  };

  return (
    <div className="p-4 space-y-4">
      <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
        {title}
      </h3>
      {props.map((prop) => (
        <div key={prop.name} className="space-y-1.5">
          <label className="flex items-center justify-between">
            <span className="text-sm font-medium">{prop.name}</span>
            <code className="text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
              {prop.type.length > 20 ? prop.type.substring(0, 20) + "..." : prop.type}
            </code>
          </label>
          {prop.description && (
            <p className="text-xs text-muted-foreground">{prop.description}</p>
          )}
          {renderInput(prop)}
        </div>
      ))}

      {props.length === 0 && (
        <p className="text-sm text-muted-foreground">No configurable props</p>
      )}
    </div>
  );
}
