import { useEffect, useSyncExternalStore } from "react";
import { supabase } from "@/lib/supabase";

// Saved listings live in this browser's localStorage as a list of IDs.
export const SAVED_KEY = "lizt-saved-events";

// Fired in this tab whenever the saved list changes. The browser's own
// "storage" event only fires in *other* tabs, so we need both.
const CHANGE_EVENT = "lizt-saved-change";

export function readSavedIds(): string[] {
  try {
    const stored = localStorage.getItem(SAVED_KEY);
    const parsed: unknown = stored ? JSON.parse(stored) : [];

    return Array.isArray(parsed) &&
      parsed.every((id) => typeof id === "string")
      ? parsed
      : [];
  } catch {
    return [];
  }
}

export function writeSavedIds(ids: string[]) {
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify(ids));
  } catch {
    console.error("Could not save LIZT listings in this browser.");
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function clearSavedIds() {
  writeSavedIds([]);
}

// Adds the ID if it isn't saved, removes it if it is. Returns the new list.
export function toggleSavedId(id: string): string[] {
  const ids = readSavedIds();
  const next = ids.includes(id)
    ? ids.filter((savedId) => savedId !== id)
    : [...ids, id];

  writeSavedIds(next);
  return next;
}

export function removeSavedId(id: string) {
  writeSavedIds(readSavedIds().filter((savedId) => savedId !== id));
}

// --- React hook -----------------------------------------------------------

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

// useSyncExternalStore needs the same array back until the data changes.
let cachedRaw: string | null | undefined;
let cachedIds: string[] = [];

function getSnapshot(): string[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(SAVED_KEY);
  } catch {
    // Storage blocked: treat as nothing saved.
  }

  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedIds = readSavedIds();
  }

  return cachedIds;
}

// On the server (and during hydration) we don't know what's saved yet.
function getServerSnapshot(): null {
  return null;
}

/**
 * The saved listing IDs, kept in sync across every component and tab.
 * `ready` is false until the browser's saved list has been read, so pages
 * can show a loading state instead of flashing "nothing saved".
 */
export function useSavedIds() {
  const ids = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return { savedIds: ids ?? [], ready: ids !== null };
}

// --- Cleanup --------------------------------------------------------------

// IDs already checked against the database since this page load, so we
// only look up each saved listing once instead of on every change.
const checkedIds = new Set<string>();

/**
 * Removes saved IDs whose listing was deleted, unapproved, or has ended.
 * Without this, the saved count would keep including listings that no
 * longer exist. Mount it once somewhere that's on every page (the nav).
 */
export function useSavedIdsCleanup() {
  const { savedIds, ready } = useSavedIds();
  const uncheckedKey = savedIds.filter((id) => !checkedIds.has(id)).join(",");

  useEffect(() => {
    if (!ready || !uncheckedKey) return;

    const ids = uncheckedKey.split(",");
    ids.forEach((id) => checkedIds.add(id));

    async function removeMissingListings() {
      const { data, error } = await supabase
        .from("listings")
        .select("id, listing_type, start_at, end_at")
        .in("id", ids)
        .eq("status", "approved");

      // If the lookup fails, keep everything and try again next page load.
      // Never clear someone's saves because of a network error.
      if (error) {
        ids.forEach((id) => checkedIds.delete(id));
        return;
      }

      const stillLive = new Set(
        (data ?? [])
          .filter((listing) => !hasExpired(listing))
          .map((listing) => listing.id as string)
      );
      const gone = new Set(ids.filter((id) => !stillLive.has(id)));

      if (gone.size > 0) {
        writeSavedIds(readSavedIds().filter((id) => !gone.has(id)));
      }
    }

    removeMissingListings();
  }, [ready, uncheckedKey]);
}

// --- Expiry ---------------------------------------------------------------

type ExpirableListing = {
  listing_type: string | null;
  start_at: string | null;
  end_at: string | null;
};

function startOfDay(date: Date) {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  return result;
}

// A listing has expired once its end time passes. Events with no end
// time stay live for the whole day they start on.
export function hasExpired(listing: ExpirableListing, now = new Date()) {
  if (listing.end_at) {
    const end = new Date(listing.end_at);
    if (!Number.isNaN(end.getTime())) {
      return end.getTime() < now.getTime();
    }
  }

  if (listing.listing_type === "event" && listing.start_at) {
    const start = new Date(listing.start_at);

    if (!Number.isNaN(start.getTime())) {
      return startOfDay(start).getTime() < startOfDay(now).getTime();
    }
  }

  return false;
}
