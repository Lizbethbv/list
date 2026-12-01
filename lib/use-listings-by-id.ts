import { useEffect, useState } from "react";
import type { Listing } from "@/lib/listings";
import { supabase } from "@/lib/supabase";

/**
 * Looks up approved listings by ID, fetching each one once. A value of
 * `null` means we asked and the listing is no longer available.
 */
export function useListingsById(ids: string[]) {
  const [byId, setById] = useState<Record<string, Listing | null>>({});
  const [error, setError] = useState("");

  const missingKey = ids.filter((id) => !(id in byId)).join(",");

  useEffect(() => {
    if (!missingKey) return;

    const missing = missingKey.split(",");
    let cancelled = false;

    async function load() {
      const { data, error } = await supabase
        .from("listings")
        .select(
          "id, title, description, image_url, category, categories, listing_type, start_at, end_at, price_type, price_min, price_max, address, city, status, source_url"
        )
        .in("id", missing)
        .eq("status", "approved");

      if (cancelled) return;

      if (error) {
        setError(error.message);
        return;
      }

      const found: Record<string, Listing | null> = {};
      for (const id of missing) found[id] = null;
      for (const listing of (data ?? []) as Listing[]) {
        found[listing.id] = listing;
      }

      setError("");
      setById((previous) => ({ ...previous, ...found }));
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [missingKey]);

  return { byId, error, loading: missingKey !== "" && !error };
}
