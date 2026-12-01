
import { useEffect, useSyncExternalStore } from "react";
import { supabase } from "@/lib/supabase";

// Saved listings live in this browser's localStorage.
export const SAVED_KEY = "lizt-saved-events";

// Keeps every component in the same tab synchronized.
const CHANGE_EVENT = "lizt-saved-change";

export function readSavedIds(): string[] {
  try {
    const stored = localStorage.getItem(SAVED_KEY);
    const parsed: unknown = stored ? JSON.parse(stored) : [];

    return Array.isArray(parsed) &&
      parsed.every((id) => typeof id === "string")
      ? [...new Set(parsed)]
      : [];
  } catch {
    return [];
  }
}

export function writeSavedIds(ids: string[]) {
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify([...new Set(ids)]));
  } catch {
    console.error("Could not save LIZT listings in this browser.");
  }

  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function clearSavedIds() {
  writeSavedIds([]);
}

// Adds an ID if it isn't saved; removes it if it is.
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

// Cache the snapshot so React receives the same array
// until localStorage actually changes.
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

// During server rendering, saved IDs are not available yet.
function getServerSnapshot(): null {
  return null;
}

/**
 * Saved listing IDs, synchronized across components and browser tabs.
 */
export function useSavedIds() {
  const ids = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  return {
    savedIds: ids ?? [],
    ready: ids !== null,
  };
}

// --- Automatic cleanup ----------------------------------------------------

type ExpirableListing = {
  id?: string;
  listing_type: string | null;
  start_at: string | null;
  end_at: string | null;
};

/**
 * Checks saved listings against Supabase.
 *
 * Removes listings that:
 * - Were deleted from Supabase.
 * - Are no longer approved.
 * - Have already ended.
 *
 * Checks immediately, then every 60 seconds while the site is open.
 */
export function useSavedIdsCleanup() {
  const { savedIds, ready } = useSavedIds();
  const savedKey = savedIds.join(",");

  useEffect(() => {
    if (!ready || !savedKey) return;

    let cancelled = false;
    let checking = false;

    const ids = savedKey.split(",");

    async function cleanSavedListings() {
      if (checking || cancelled) return;

      checking = true;

      try {
        const { data, error } = await supabase
          .from("listings")
          .select("id, listing_type, start_at, end_at")
          .in("id", ids)
          .eq("status", "approved");

        if (cancelled) return;

        // Never remove saves because of a temporary database error.
        if (error) {
          console.error("Could not check saved LIZT listings:", error);
          return;
        }

        const stillLive = new Set(
          (data ?? [])
            .filter((listing) => !hasExpired(listing))
            .map((listing) => listing.id)
        );

        const gone = new Set(
          ids.filter((id) => !stillLive.has(id))
        );

        if (gone.size > 0) {
          // Read the latest list so we don't overwrite changes
          // the user made while the database request was running.
          const currentIds = readSavedIds();

          writeSavedIds(
            currentIds.filter((id) => !gone.has(id))
          );
        }
      } catch (error) {
        console.error("Saved listing cleanup failed:", error);
      } finally {
        checking = false;
      }
    }

    // Check as soon as the navigation loads.
    cleanSavedListings();

    // Recheck regularly for deleted or expired listings.
    const interval = window.setInterval(
      cleanSavedListings,
      60_000
    );

    // Also check when the user returns to the browser tab.
    function handleVisibilityChange() {
      if (document.visibilityState === "visible") {
        cleanSavedListings();
      }
    }

    window.addEventListener("focus", cleanSavedListings);
    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    return () => {
      cancelled = true;
      window.clearInterval(interval);
      window.removeEventListener("focus", cleanSavedListings);
      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
    };
  }, [ready, savedKey]);
}

// --- Expiry ---------------------------------------------------------------

type ExpirableDateFields = {
  listing_type: string | null;
  start_at: string | null;
  end_at: string | null;
};

function startOfDay(date: Date) {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  return result;
}

/**
 * An event expires when its end time passes.
 * If it has no end time, it expires after its start date.
 */
export function hasExpired(
  listing: ExpirableDateFields,
  now = new Date()
): boolean {
  if (listing.end_at) {
    const end = new Date(listing.end_at);

    if (!Number.isNaN(end.getTime())) {
      return end.getTime() < now.getTime();
    }
  }

  if (listing.listing_type === "event" && listing.start_at) {
    const start = new Date(listing.start_at);

    if (!Number.isNaN(start.getTime())) {
      return (
        startOfDay(start).getTime() <
        startOfDay(now).getTime()
      );
    }
  }

  return false;
}
