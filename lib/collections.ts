import { createLocalStore } from "@/lib/local-store";

/**
 * LIZT Collections: named groups of saved listings, kept in this browser.
 * They only hold listing IDs. Saving and unsaving stay in lib/saved.ts, so
 * nothing here ever changes what's saved.
 */
export type Collection = { id: string; name: string; listingIds: string[] };

export const MAX_NAME = 40;

export const NAME_IDEAS = [
  "Date Night Ideas",
  "Weekend Wishlist",
  "Atlanta Bucket List",
];

function isText(value: unknown): value is string {
  return typeof value === "string";
}

const store = createLocalStore<Collection[]>("lizt-collections", [], (value) =>
  Array.isArray(value)
    ? value
        .filter((item) => item && isText(item.id) && isText(item.name))
        .map((item) => ({
          id: item.id,
          name: item.name,
          listingIds: Array.isArray(item.listingIds)
            ? [...new Set<string>(item.listingIds.filter(isText))]
            : [],
        }))
    : []
);

export function useCollections() {
  const collections = store.useValue();
  return { collections: collections ?? [], ready: collections !== null };
}

function cleanName(name: string) {
  return name.trim().replace(/\s+/g, " ").slice(0, MAX_NAME);
}

function findByName(name: string) {
  const wanted = cleanName(name).toLowerCase();
  return store.read().find((item) => item.name.toLowerCase() === wanted);
}

/**
 * Creates a collection, or returns the one that already has this name.
 * Returns null when the name is empty.
 */
export function createCollection(name: string, listingIds: string[] = []) {
  const cleaned = cleanName(name);
  if (!cleaned) return null;

  const existing = findByName(cleaned);
  if (existing) {
    for (const listingId of listingIds) {
      if (!existing.listingIds.includes(listingId)) {
        toggleInCollection(existing.id, listingId);
      }
    }
    return existing.id;
  }

  const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  store.write([...store.read(), { id, name: cleaned, listingIds }]);
  return id;
}

// Returns false when the name is empty or another collection has it.
export function renameCollection(id: string, name: string) {
  const cleaned = cleanName(name);
  const existing = findByName(cleaned);
  if (!cleaned || (existing && existing.id !== id)) return false;

  store.write(
    store
      .read()
      .map((item) => (item.id === id ? { ...item, name: cleaned } : item))
  );
  return true;
}

export function deleteCollection(id: string) {
  store.write(store.read().filter((item) => item.id !== id));
}

export function toggleInCollection(id: string, listingId: string) {
  store.write(
    store.read().map((item) => {
      if (item.id !== id) return item;

      return {
        ...item,
        listingIds: item.listingIds.includes(listingId)
          ? item.listingIds.filter((other) => other !== listingId)
          : [...item.listingIds, listingId],
      };
    })
  );
}
