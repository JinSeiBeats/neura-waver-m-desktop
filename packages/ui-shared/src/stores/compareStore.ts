import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { StoreApi, UseBoundStore } from "zustand";

/**
 * Minimal shape every comparable item must have.
 * Consuming repos extend this with product-specific fields.
 */
export interface CompareItem {
  id: number;
  [key: string]: unknown;
}

export interface CompareStore<T extends CompareItem> {
  items: T[];
  maxItems: number;
  addItem: (item: T) => boolean;
  removeItem: (id: number) => void;
  clearAll: () => void;
  isInCompare: (id: number) => boolean;
  canAdd: () => boolean;
}

export interface CreateCompareStoreOptions<T extends CompareItem> {
  /** localStorage key for persistence, e.g. "filament-compare" */
  storageKey: string;
  /** Maximum number of items allowed in compare (default: 4) */
  maxItems?: number;
  /**
   * Optional function to strip heavy data before persisting.
   * Receives the full item and returns a partial version for storage.
   * If omitted, the full item is persisted.
   */
  partialize?: (item: T) => Partial<T>;
}

/**
 * Factory that creates a typed Zustand compare store.
 *
 * @example
 * ```ts
 * import { createCompareStore } from "@mw/ui-shared/stores/compareStore";
 * import type { FilamentWithManufacturer } from "@/db/queries/filaments";
 *
 * export const useCompareStore = createCompareStore<FilamentWithManufacturer>({
 *   storageKey: "filament-compare",
 *   partialize: (f) => ({
 *     id: f.id, name: f.name, slug: f.slug,
 *     // ...only the fields you want persisted
 *   }),
 * });
 * ```
 */
export function createCompareStore<T extends CompareItem>(
  options: CreateCompareStoreOptions<T>
): UseBoundStore<StoreApi<CompareStore<T>>> {
  const { storageKey, maxItems = 4, partialize } = options;

  return create<CompareStore<T>>()(
    persist(
      (set, get) => ({
        items: [],
        maxItems,

        addItem: (item) => {
          const { items, maxItems: max, isInCompare } = get();
          if (items.length >= max || isInCompare(item.id)) {
            return false;
          }
          set({ items: [...items, item] } as Partial<CompareStore<T>>);
          return true;
        },

        removeItem: (id) => {
          set((state) => ({
            items: state.items.filter((i) => i.id !== id),
          }));
        },

        clearAll: () => {
          set({ items: [] } as Partial<CompareStore<T>>);
        },

        isInCompare: (id) => {
          return get().items.some((i) => i.id === id);
        },

        canAdd: () => {
          return get().items.length < get().maxItems;
        },
      }),
      {
        name: storageKey,
        partialize: partialize
          ? (state) =>
              ({
                items: state.items.map(partialize),
              } as unknown as CompareStore<T>)
          : (state) =>
              ({
                items: state.items,
              } as unknown as CompareStore<T>),
      }
    )
  );
}
