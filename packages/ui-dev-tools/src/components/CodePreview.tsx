"use client";

import { useState } from "react";

interface CodePreviewProps {
  /** Component name */
  componentName: string;
  /** Props to display */
  props: Record<string, unknown>;
  /** Package to import from */
  importFrom?: string;
  /** Show copy button */
  showCopy?: boolean;
}

/**
 * Display generated code with syntax highlighting
 */
export function CodePreview({
  componentName,
  props,
  importFrom = "@mw/ui",
  showCopy = true,
}: CodePreviewProps) {
  const [copied, setCopied] = useState(false);

  // Generate code string
  const generateCode = () => {
    const propsString = Object.entries(props)
      .filter(([_, value]) => value !== undefined && value !== null && value !== "")
      .map(([key, value]) => {
        if (typeof value === "boolean") {
          return value ? key : `${key}={false}`;
        }
        if (typeof value === "string") {
          if (key === "children") return null;
          return `${key}="${value}"`;
        }
        if (typeof value === "number") {
          return `${key}={${value}}`;
        }
        return `${key}={${JSON.stringify(value)}}`;
      })
      .filter(Boolean)
      .join(" ");

    const children = props.children;
    const hasChildren = children !== undefined && children !== null && children !== "";

    if (hasChildren) {
      return `<${componentName}${propsString ? " " + propsString : ""}>\n  ${children}\n</${componentName}>`;
    }

    return `<${componentName}${propsString ? " " + propsString : ""} />`;
  };

  const code = generateCode();

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between px-4 py-2 border-b">
        <span className="text-sm font-medium">Code</span>
        {showCopy && (
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-2 py-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            {copied ? (
              <span className="text-green-500">Copied!</span>
            ) : (
              <span>Copy</span>
            )}
          </button>
        )}
      </div>
      <div className="flex-1 overflow-auto">
        <pre className="p-4 text-sm font-mono">
          <code className="text-primary">{`import { ${componentName} } from "${importFrom}";`}</code>
          {"\n\n"}
          <code>{code}</code>
        </pre>
      </div>
    </div>
  );
}
