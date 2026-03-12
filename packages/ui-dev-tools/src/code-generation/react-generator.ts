/**
 * React Code Generator
 *
 * Generates React/JSX code from component configurations.
 */

import type { GeneratedCode, LayoutNode } from "../types";

/**
 * Options for code generation
 */
export interface ReactGeneratorOptions {
  /** Use TypeScript (tsx) or JavaScript (jsx) */
  typescript?: boolean;
  /** Include imports */
  includeImports?: boolean;
  /** Package to import from */
  importFrom?: string;
  /** Indent string (spaces or tabs) */
  indent?: string;
  /** Whether to use self-closing tags when possible */
  selfClosing?: boolean;
}

const DEFAULT_OPTIONS: ReactGeneratorOptions = {
  typescript: true,
  includeImports: true,
  importFrom: "@mw/ui",
  indent: "  ",
  selfClosing: true,
};

/**
 * Generate import statement for components
 */
export function generateImport(
  components: string[],
  from: string
): string {
  if (components.length === 0) return "";

  const sorted = [...components].sort();
  return `import { ${sorted.join(", ")} } from "${from}";`;
}

/**
 * Format props as JSX attributes
 */
export function formatProps(
  props: Record<string, unknown>,
  indent: string,
  isMultiline: boolean
): string {
  const entries = Object.entries(props).filter(
    ([, value]) => value !== undefined && value !== null
  );

  if (entries.length === 0) return "";

  const formatValue = (value: unknown): string => {
    if (typeof value === "string") {
      return `"${value}"`;
    }
    if (typeof value === "boolean") {
      return value ? "" : "{false}"; // true = shorthand, false = explicit
    }
    if (typeof value === "number") {
      return `{${value}}`;
    }
    if (typeof value === "function") {
      return `{${value.toString()}}`;
    }
    if (Array.isArray(value)) {
      return `{${JSON.stringify(value)}}`;
    }
    if (typeof value === "object") {
      return `{${JSON.stringify(value)}}`;
    }
    return `{${String(value)}}`;
  };

  const formatAttribute = ([key, value]: [string, unknown]): string => {
    // Boolean shorthand
    if (value === true) {
      return key;
    }
    const formatted = formatValue(value);
    return formatted ? `${key}=${formatted}` : key;
  };

  if (isMultiline) {
    return entries
      .map(formatAttribute)
      .map((attr) => `\n${indent}${attr}`)
      .join("");
  }

  return " " + entries.map(formatAttribute).join(" ");
}

/**
 * Generate JSX for a single component
 */
export function generateComponentJSX(
  name: string,
  props: Record<string, unknown>,
  children?: string,
  options: ReactGeneratorOptions = DEFAULT_OPTIONS
): string {
  const { indent = "  ", selfClosing = true } = options;

  // Determine if props should be multiline (more than 3 or long values)
  const propCount = Object.keys(props).length;
  const isMultiline = propCount > 3;

  const propsString = formatProps(props, indent, isMultiline);

  // Self-closing tag
  if (!children && selfClosing) {
    if (isMultiline) {
      return `<${name}${propsString}\n/>`;
    }
    return `<${name}${propsString} />`;
  }

  // Tag with children
  if (isMultiline) {
    return `<${name}${propsString}\n>\n${indent}${children || ""}\n</${name}>`;
  }
  return `<${name}${propsString}>${children || ""}</${name}>`;
}

/**
 * Generate full component code with imports
 */
export function generateFullComponent(
  componentName: string,
  usage: {
    props: Record<string, unknown>;
    children?: string;
  },
  options: ReactGeneratorOptions = DEFAULT_OPTIONS
): GeneratedCode {
  const { typescript = true, includeImports = true, importFrom = "@mw/ui" } = options;

  const imports: string[] = [];
  let code = "";

  if (includeImports) {
    imports.push(generateImport([componentName], importFrom));
    code += imports.join("\n") + "\n\n";
  }

  code += generateComponentJSX(componentName, usage.props, usage.children, options);

  return {
    code,
    language: typescript ? "tsx" : "jsx",
    imports,
  };
}

/**
 * Generate code from a layout tree
 */
export function generateLayoutCode(
  node: LayoutNode,
  options: ReactGeneratorOptions = DEFAULT_OPTIONS
): GeneratedCode {
  const { indent = "  ", typescript = true, importFrom = "@mw/ui" } = options;

  // Collect all unique component types
  const collectComponents = (n: LayoutNode): Set<string> => {
    const components = new Set<string>([n.type]);
    if (n.children) {
      for (const child of n.children) {
        for (const c of collectComponents(child)) {
          components.add(c);
        }
      }
    }
    return components;
  };

  const components = collectComponents(node);

  // Generate JSX recursively
  const generateJSX = (n: LayoutNode, depth: number): string => {
    const currentIndent = indent.repeat(depth);
    const childIndent = indent.repeat(depth + 1);

    const props: Record<string, unknown> = {
      ...n.props,
    };

    if (n.className) {
      props.className = n.className;
    }

    if (!n.children || n.children.length === 0) {
      return `${currentIndent}<${n.type}${formatProps(props, childIndent, Object.keys(props).length > 2)} />`;
    }

    const childrenJSX = n.children
      .map((child) => generateJSX(child, depth + 1))
      .join("\n");

    return `${currentIndent}<${n.type}${formatProps(props, childIndent, Object.keys(props).length > 2)}>\n${childrenJSX}\n${currentIndent}</${n.type}>`;
  };

  // Build full code
  const imports: string[] = [];
  if (components.size > 0) {
    imports.push(generateImport([...components], importFrom));
  }

  let code = "";
  if (imports.length > 0) {
    code = imports.join("\n") + "\n\n";
  }
  code += generateJSX(node, 0);

  return {
    code,
    language: typescript ? "tsx" : "jsx",
    imports,
  };
}

/**
 * Generate a component wrapper (for playground)
 */
export function generateComponentWrapper(
  componentName: string,
  props: Record<string, unknown>,
  options: ReactGeneratorOptions = DEFAULT_OPTIONS
): GeneratedCode {
  const { typescript = true, importFrom = "@mw/ui", indent = "  " } = options;

  const ext = typescript ? "tsx" : "jsx";
  const typeAnnotation = typescript ? ": React.FC" : "";

  const imports = [
    `import React from "react";`,
    generateImport([componentName], importFrom),
  ];

  const jsx = generateComponentJSX(componentName, props, undefined, options);

  const code = `${imports.join("\n")}

export const ${componentName}Example${typeAnnotation} = () => {
${indent}return (
${indent}${indent}${jsx}
${indent});
};
`;

  return {
    code,
    language: ext as "tsx" | "jsx",
    filename: `${componentName}Example.${ext}`,
    imports,
  };
}
