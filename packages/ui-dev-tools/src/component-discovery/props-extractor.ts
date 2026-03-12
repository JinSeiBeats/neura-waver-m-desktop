/**
 * Props Extractor
 *
 * Extracts prop types from React components using TypeScript.
 * This is a simplified version that works without full TS compiler API.
 */

import type { PropMeta, SimplePropType } from "../types";

/**
 * Map TypeScript type to simple type
 */
export function mapToSimpleType(typeString: string): SimplePropType {
  const lower = typeString.toLowerCase().trim();

  // String types
  if (lower === "string" || lower.startsWith("\"") || lower.startsWith("'")) {
    return "string";
  }

  // Number types
  if (lower === "number" || lower === "bigint" || !isNaN(Number(lower))) {
    return "number";
  }

  // Boolean
  if (lower === "boolean" || lower === "true" || lower === "false") {
    return "boolean";
  }

  // Function types
  if (
    lower.includes("=>") ||
    lower.startsWith("function") ||
    lower.includes("callback")
  ) {
    return "function";
  }

  // React node types
  if (
    lower.includes("reactnode") ||
    lower.includes("react.reactnode") ||
    lower === "node"
  ) {
    return "node";
  }

  // React element types
  if (
    lower.includes("reactelement") ||
    lower.includes("jsx.element") ||
    lower === "element"
  ) {
    return "element";
  }

  // Array types
  if (lower.endsWith("[]") || lower.startsWith("array<")) {
    return "array";
  }

  // Union types (excluding simple boolean unions)
  if (lower.includes("|")) {
    const parts = lower.split("|").map((p) => p.trim());
    // Check if it's a string literal union
    if (parts.every((p) => p.startsWith("\"") || p.startsWith("'"))) {
      return "enum";
    }
    return "union";
  }

  // Object types
  if (
    lower.startsWith("{") ||
    lower.includes("object") ||
    lower.includes("record<")
  ) {
    return "object";
  }

  return "unknown";
}

/**
 * Extract options from union type
 */
export function extractUnionOptions(typeString: string): string[] {
  if (!typeString.includes("|")) {
    return [];
  }

  return typeString
    .split("|")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      // Remove quotes from string literals
      if (part.startsWith("\"") || part.startsWith("'")) {
        return part.slice(1, -1);
      }
      return part;
    });
}

/**
 * Parse a TypeScript interface/type string to extract props
 * This is a simplified parser for common patterns
 */
export function parsePropsFromTypeString(typeString: string): PropMeta[] {
  const props: PropMeta[] = [];

  // Remove interface/type wrapper
  const content = typeString
    .replace(/^(interface|type)\s+\w+\s*(extends\s+[\w<>,\s]+)?\s*[={]/, "")
    .replace(/[};]\s*$/, "")
    .trim();

  // Split by semicolons or newlines, handling nested braces
  const lines = splitProps(content);

  for (const line of lines) {
    const prop = parseProperty(line.trim());
    if (prop) {
      props.push(prop);
    }
  }

  return props;
}

/**
 * Split props string handling nested braces
 */
function splitProps(content: string): string[] {
  const result: string[] = [];
  let current = "";
  let depth = 0;

  for (const char of content) {
    if (char === "{" || char === "<" || char === "(") {
      depth++;
      current += char;
    } else if (char === "}" || char === ">" || char === ")") {
      depth--;
      current += char;
    } else if ((char === ";" || char === "\n") && depth === 0) {
      if (current.trim()) {
        result.push(current.trim());
      }
      current = "";
    } else {
      current += char;
    }
  }

  if (current.trim()) {
    result.push(current.trim());
  }

  return result;
}

/**
 * Parse a single property line
 */
function parseProperty(line: string): PropMeta | null {
  // Match pattern: name?: type
  const match = line.match(/^(\w+)(\?)?:\s*(.+)$/);

  if (!match) {
    return null;
  }

  const [, name, optional, typeString] = match;

  const simpleType = mapToSimpleType(typeString);
  const options =
    simpleType === "enum" || simpleType === "union"
      ? extractUnionOptions(typeString)
      : undefined;

  return {
    name,
    type: typeString,
    simpleType,
    required: !optional,
    options,
  };
}

/**
 * Common React prop definitions for fallback
 */
export const COMMON_REACT_PROPS: PropMeta[] = [
  {
    name: "className",
    type: "string",
    simpleType: "string",
    required: false,
    description: "CSS class name",
  },
  {
    name: "style",
    type: "React.CSSProperties",
    simpleType: "object",
    required: false,
    description: "Inline styles",
  },
  {
    name: "children",
    type: "React.ReactNode",
    simpleType: "node",
    required: false,
    description: "Child elements",
  },
  {
    name: "id",
    type: "string",
    simpleType: "string",
    required: false,
    description: "Element ID",
  },
];

/**
 * Common HTML event props
 */
export const COMMON_EVENT_PROPS: PropMeta[] = [
  {
    name: "onClick",
    type: "React.MouseEventHandler",
    simpleType: "function",
    required: false,
    description: "Click handler",
  },
  {
    name: "onChange",
    type: "React.ChangeEventHandler",
    simpleType: "function",
    required: false,
    description: "Change handler",
  },
  {
    name: "onFocus",
    type: "React.FocusEventHandler",
    simpleType: "function",
    required: false,
    description: "Focus handler",
  },
  {
    name: "onBlur",
    type: "React.FocusEventHandler",
    simpleType: "function",
    required: false,
    description: "Blur handler",
  },
];

/**
 * Merge prop definitions, preferring the first occurrence
 */
export function mergeProps(...propArrays: PropMeta[][]): PropMeta[] {
  const seen = new Set<string>();
  const result: PropMeta[] = [];

  for (const props of propArrays) {
    for (const prop of props) {
      if (!seen.has(prop.name)) {
        seen.add(prop.name);
        result.push(prop);
      }
    }
  }

  return result;
}
