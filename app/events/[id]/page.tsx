
"use client";
import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
type Listing = {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  category: string;
  listing_type: "event" | "deal";
  start_at: string | null;
  end_at: string | null;
  price_type: "free" | "paid" | "unknown";
  price_min: number | null;
  price_max: number | null;
  address: string | null;
  city: string;
  source_url: string | null;
};

function formatEventDate(date: string | null) {
  if (!date) return "Date to be announced";

  return new Date(date).toLocaleString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatPrice(listing: Listing) {
  if (listing.price_type === "free") return "Free";
  if (listing.price_type === "unknown") return "Price to be announced";
  if (listing.price_min !== null && listing.price_max !== null) {
    if (listing.price_min === listing.price_max) {
      return `$${listing.price_min}`;
    }
    return `$${listing.price_min}–$${listing.price_max}`;
  }
  if (listing.price_min !== null) return `From $${listing.price_min}`;
  if (listing.price_max !== null) return `Up to $${listing.price_max}`;

  return "Paid";
}

function EventDetailsContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const [listing, setListing] = useState<Listing | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const toggleSaved = () => {
    if (!listing) return;

    const savedIds: string[] = JSON.parse(
        localStorage.getItem("lizt-saved-events") || "[]"
    );

    let updatedIds: string[];

    if (savedIds.includes(listing.id)) {
        updatedIds = savedIds.filter((id) => id !== listing.id);
    } else {
        updatedIds = [...savedIds, listing.id];
    }

    localStorage.setItem("lizt-saved-events", JSON.stringify(updatedIds));
    setIsSaved(updatedIds.includes(listing.id));
    };
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadListing() {
      const { data, error } = await supabase
        .from("listings")
        .select(
          "id, title, description, image_url, category, listing_type, start_at, end_at, price_type, price_min, price_max, address, city, source_url"
        )
        .eq("id", params.id)
        .eq("status", "approved")
        .maybeSingle();

      if (error) {
        setError("We couldn't load this listing. Please try again.");
      } else if (!data) {
        setError("This listing could not be found.");
      } else {
        setListing(data as Listing);
      }

      setLoading(false);
    }

    if (params.id) {
      loadListing();
    }
  }, [params.id]);
  useEffect(() => {
    if (!listing) return;

    const savedIds: string[] = JSON.parse(
        localStorage.getItem("lizt-saved-events") || "[]"
    );

    setIsSaved(savedIds.includes(listing.id));
    }, [listing]);
  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#faf7f0] text-[#24231f]">
        Loading event...
      </main>
    );
  }

  if (error || !listing) {
    return (
      <main className="min-h-screen bg-[#faf7f0] px-6 py-20 text-center text-[#24231f]">
        <p className="text-sm text-[#80652f]">LIZT · ATLANTA</p>
        <h1 className="mt-4 text-2xl font-semibold">
          {error || "Listing not found"}
        </h1>
        <button
          onClick={() => router.push("/")}
          className="mt-6 rounded-full bg-[#D4AF37] px-6 py-3 text-sm font-semibold text-[#24231f] hover:opacity-90"
        >
          Back to discover
        </button>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#faf7f0] text-[#24231f]">
      <header className="border-b border-[#e8e1d5] bg-[#faf7f0]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
          <Link
            href="/"
            className="text-2xl font-bold tracking-[0.18em]"
          >
            LIZT<span className="text-[#D4AF37]">.</span>
          </Link>

          <Link
            href="/"
            className="text-sm font-medium text-[#706e67] transition hover:text-[#D4AF37]"
          >
            ← Discover more
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
        <p className="mb-5 text-xs font-bold uppercase tracking-[0.25em] text-[#9b7935]">
          Atlanta · {listing.category}
        </p>

        {listing.image_url && (
          <div className="mb-8 h-64 overflow-hidden rounded-2xl bg-[#eee8dc] sm:h-96">
            <img
              src={listing.image_url}
              alt={listing.title}
              className="h-full w-full object-cover"
            />
          </div>
        )}

        <div className="grid gap-10 md:grid-cols-[1fr_300px]">
          <section>
            <span className="inline-block rounded-full border border-[#e8dfcc] bg-white px-3 py-1.5 text-xs font-semibold text-[#80652f]">
              {listing.listing_type === "deal" ? "Local deal" : listing.category}
            </span>

            <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <h1 className="text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">
                    {listing.title}
                </h1>

                <button
                    onClick={toggleSaved}
                    className="w-fit shrink-0 rounded-full border border-[#D4AF37] px-5 py-3 text-sm font-medium text-[#24231f] transition hover:bg-[#D4AF37] hover:text-white"
                >
                    {isSaved ? "♥ Saved" : "♡ Save Event"}
                </button>
            </div>

            <p className="mt-6 whitespace-pre-line text-base leading-8 text-[#706e67]">
              {listing.description || "More details about this listing will be available soon."}
            </p>

            <div className="mt-10 border-t border-[#e8e1d5] pt-6">
              <h2 className="text-lg font-semibold">When</h2>
              <p className="mt-2 text-sm leading-6 text-[#706e67]">
                {formatEventDate(listing.start_at)}
              </p>

              {listing.end_at && (
                <p className="mt-1 text-sm leading-6 text-[#706e67]">
                  Ends: {formatEventDate(listing.end_at)}
                </p>
              )}
            </div>

            <div className="mt-8 border-t border-[#e8e1d5] pt-6">
              <h2 className="text-lg font-semibold">Where</h2>
              <p className="mt-2 text-sm leading-6 text-[#706e67]">
                {listing.address
                  ? `${listing.address}, ${listing.city}`
                  : listing.city}
              </p>
            </div>
          </section>

          <aside className="h-fit rounded-2xl border border-[#e8e1d5] bg-white p-6">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#9b7935]">
              {listing.listing_type === "deal" ? "Local deal" : "Event details"}
            </p>

            <p className="mt-3 text-3xl font-semibold">
              {formatPrice(listing)}
            </p>

            <p className="mt-2 text-sm text-[#706e67]">
              {listing.city}, Georgia
            </p>

            {listing.source_url ? (
              <a
                href={listing.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 block rounded-full bg-[#D4AF37] px-5 py-3 text-center text-sm font-semibold text-[#24231f] transition hover:opacity-90"
              >
                View original listing ↗
              </a>
            ) : (
              <p className="mt-6 text-xs leading-5 text-[#706e67]">
                Original event link not available yet.
              </p>
            )}

            <Link
              href="/"
              className="mt-4 block text-center text-sm font-medium text-[#706e67] transition hover:text-[#D4AF37]"
            >
              Back to all listings
            </Link>
          </aside>
        </div>
      </div>

      <footer className="mt-16 border-t border-[#e8e1d5] px-5 py-8 text-center text-xs tracking-wide text-[#706e67]">
        LIZT · Discover something worth going out for.
      </footer>
    </main>
  );
}

export default function EventDetailsPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#faf7f0] text-[#24231f]">
          Loading event...
        </main>
      }
    >
      <EventDetailsContent />
    </Suspense>
  );
}
