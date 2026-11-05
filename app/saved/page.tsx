
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Listing = {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  category: string | null;
  listing_type: string | null;
  start_at: string | null;
  city: string | null;
};

export default function SavedPage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadSavedEvents() {
      const savedIds: string[] = JSON.parse(
        localStorage.getItem("lizt-saved-events") || "[]"
      );

      if (savedIds.length === 0) {
        setListings([]);
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("listings")
        .select(
          "id, title, description, image_url, category, listing_type, start_at, city"
        )
        .in("id", savedIds)
        .eq("status", "approved");

      if (error) {
        console.error("Could not load saved events:", error);
        setListings([]);
      } else {
        const savedListings = (data || []) as Listing[];

        // Keep the same order as the saved IDs.
        savedListings.sort(
          (a, b) => savedIds.indexOf(a.id) - savedIds.indexOf(b.id)
        );

        setListings(savedListings);
      }

      setLoading(false);
    }

    loadSavedEvents();
  }, []);

  return (
    <main className="min-h-screen bg-[#faf7f0] px-6 py-16 text-[#24231f]">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/"
          className="text-sm font-medium text-[#80652f] hover:underline"
        >
          ← Back to discover
        </Link>

        <p className="mt-8 text-sm font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
          LIZT
        </p>

        <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
          Saved Events
        </h1>

        <p className="mt-3 text-[#706e67]">
          Your favorite events and local experiences, all in one place.
        </p>

        {loading ? (
          <p className="mt-12 text-[#706e67]">Loading your saved events...</p>
        ) : listings.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-[#e8e1d5] bg-white p-10 text-center">
            <p className="text-xl font-semibold">Nothing saved just yet</p>
            <p className="mt-2 text-sm text-[#706e67]">
              Explore LIZT and save events you want to remember.
            </p>
            <Link
              href="/"
              className="mt-6 inline-block rounded-full bg-[#24231f] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#D4AF37]"
            >
              Discover events
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((listing) => (
              <Link
                href={`/events/${listing.id}`}
                key={listing.id}
                className="group overflow-hidden rounded-[1.25rem] border border-[#e8e1d5] bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#D4AF37] hover:shadow-[0_16px_40px_rgba(36,31,24,0.10)]"
              >
                {listing.image_url ? (
                  <div className="h-56 overflow-hidden bg-[#eee8dc]">
                    <img
                      src={listing.image_url}
                      alt={listing.title}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                ) : (
                  <div className="flex h-56 items-center justify-center bg-[#eee8dc] text-sm text-[#80652f]">
                    LIZT
                  </div>
                )}

                <div className="p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#80652f]">
                    {listing.listing_type === "deal"
                      ? "Local deal"
                      : listing.category || "Event"}
                  </p>

                  <h2 className="mt-2 text-xl font-semibold">
                    {listing.title}
                  </h2>

                  <p className="mt-2 line-clamp-3 text-sm leading-6 text-[#706e67]">
                    {listing.description || "Discover more details about this listing."}
                  </p>

                  <p className="mt-4 text-sm text-[#706e67]">
                    {listing.city || "Location details coming soon"}
                  </p>

                  <p className="mt-4 text-sm font-medium text-[#80652f]">
                    View details →
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
