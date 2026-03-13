/**
 * Registry and lookup utilities for EntityConfig instances.
 *
 * Provides a generic, type-safe registry pattern that any ecosystem can use.
 * The same pattern used by ODYN's device registry, now generalized.
 */

import type { EntityConfig } from "./entity-config";

// ---------------------------------------------------------------------------
// EntityRegistry<T> — generic registry class
// ---------------------------------------------------------------------------

/**
 * A typed registry for EntityConfig instances.
 *
 * Usage:
 *   const products = new EntityRegistry<ProductAttributes>();
 *   products.register(filamentConfig);
 *   products.register(machineConfig);
 *   const cfg = products.getByKey("filament");
 *
 * @typeParam T - The domain-specific attributes type
 */
export class EntityRegistry<T> {
  private readonly store = new Map<string, EntityConfig<T>>();

  /** Register an entity config. Overwrites any existing entry with the same key. */
  register(config: EntityConfig<T>): void {
    this.store.set(config.key, config);
  }

  /** Register multiple entity configs at once. */
  registerAll(configs: EntityConfig<T>[]): void {
    for (const config of configs) {
      this.store.set(config.key, config);
    }
  }

  /** Get a config by its key, or undefined if not registered. */
  getByKey(key: string): EntityConfig<T> | undefined {
    return this.store.get(key);
  }

  /** Get a config by its key, throwing if not found. */
  getByKeyOrThrow(key: string): EntityConfig<T> {
    const config = this.store.get(key);
    if (!config) {
      throw new Error(
        `Entity '${key}' not found. Available: [${this.getKeys().join(", ")}]`
      );
    }
    return config;
  }

  /** Get a config by its slug, or undefined if not registered. */
  getBySlug(slug: string): EntityConfig<T> | undefined {
    for (const config of this.store.values()) {
      if (config.slug === slug) return config;
    }
    return undefined;
  }

  /** Get a config by its slug, throwing if not found. */
  getBySlugOrThrow(slug: string): EntityConfig<T> {
    const config = this.getBySlug(slug);
    if (!config) {
      throw new Error(
        `Entity with slug '${slug}' not found. Available slugs: [${this.getSlugs().join(", ")}]`
      );
    }
    return config;
  }

  /** Get a config by its port number, or undefined if not found. */
  getByPort(port: number): EntityConfig<T> | undefined {
    for (const config of this.store.values()) {
      if (config.port === port) return config;
    }
    return undefined;
  }

  /** Return all registered configs, sorted by key. */
  getAll(): EntityConfig<T>[] {
    return Array.from(this.store.values()).sort((a, b) =>
      a.key.localeCompare(b.key)
    );
  }

  /** Return all registered keys. */
  getKeys(): string[] {
    return Array.from(this.store.keys()).sort();
  }

  /** Return all registered slugs. */
  getSlugs(): string[] {
    return this.getAll().map((c) => c.slug);
  }

  /** Return the number of registered entities. */
  get size(): number {
    return this.store.size;
  }

  /** Check if a key is registered. */
  has(key: string): boolean {
    return this.store.has(key);
  }

  /** Clear the registry. Primarily useful for testing. */
  clear(): void {
    this.store.clear();
  }
}

// ---------------------------------------------------------------------------
// Standalone helper functions (for simple use cases without a registry)
// ---------------------------------------------------------------------------

/**
 * Find an entity config by key in an array.
 */
export function getConfigByKey<T>(
  configs: EntityConfig<T>[],
  key: string
): EntityConfig<T> | undefined {
  return configs.find((c) => c.key === key);
}

/**
 * Find an entity config by slug in an array.
 */
export function getConfigBySlug<T>(
  configs: EntityConfig<T>[],
  slug: string
): EntityConfig<T> | undefined {
  return configs.find((c) => c.slug === slug);
}

/**
 * Find an entity config by port number in an array.
 */
export function getConfigByPort<T>(
  configs: EntityConfig<T>[],
  port: number
): EntityConfig<T> | undefined {
  return configs.find((c) => c.port === port);
}

/**
 * Get a route pattern from an entity config.
 * Returns undefined if the route name doesn't exist.
 */
export function getRoute<T>(
  config: EntityConfig<T>,
  routeName: string
): string | undefined {
  return config.routes[routeName];
}

/**
 * Resolve a route pattern by replacing [param] placeholders.
 *
 * Example:
 *   resolveRoute(config, "detail", { slug: "pla-basic" })
 *   // "/filaments/pla-basic"
 */
export function resolveRoute<T>(
  config: EntityConfig<T>,
  routeName: string,
  params: Record<string, string>
): string | undefined {
  const pattern = config.routes[routeName];
  if (!pattern) return undefined;

  let resolved = pattern;
  for (const [param, value] of Object.entries(params)) {
    resolved = resolved.replace(`[${param}]`, value);
  }
  return resolved;
}
