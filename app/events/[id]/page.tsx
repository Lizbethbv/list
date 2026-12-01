"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { ArrowLeftIcon, ArrowOutIcon } from "@/components/icons";
import { PlanButton, SaveButton } from "@/components/listing-actions";
import { ListingImage } from "@/components/listing-image";
import { hasExpired } from "@/lib/saved";
import {
  formatLocation,
  formatPrice,
  type Listing as ListingRow,
} from "@/lib/listings";

type Listing = Omit<ListingRow, "status" | "categories">;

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

function EventDetailsContent() {
  const params = useParams<{ id: string }>();

  const [listing, setListing] = useState<Listing | null>(null);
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

  if (loading) return <LoadingEvent />;

  if (error || !listing) {
    return (
      <main className="mx-auto max-w-xl px-5 py-24 text-center">
        <h1 className="font-display text-3xl">
          {error || "Listing not found"}
        </h1>
        <Link href="/" className="btn-primary mt-8">
          Back to Discover
        </Link>
      </main>
    );
  }

  const isDeal = listing.listing_type === "deal";
  const ended = hasExpired(listing);

  return (
    <main className="mx-auto max-w-6xl px-5 pt-6 sm:px-8 sm:pt-10">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-ink"
      >
        <ArrowLeftIcon className="h-4 w-4" />
        Discover more
      </Link>

      <div className="relative mt-5 h-72 overflow-hidden rounded-3xl bg-cream shadow-card sm:h-[28rem]">
        <ListingImage
          src={listing.image_url}
          title={listing.title}
          category={listing.category}
          sizes="(min-width: 1152px) 1088px, 100vw"
          eager
        />
      </div>

      {ended && (
        <p className="mt-6 rounded-2xl border border-sand bg-paper px-5 py-4 text-sm text-muted">
          This {isDeal ? "deal" : "event"} has already ended.{" "}
          <Link
            href="/"
            className="text-ink underline decoration-gold underline-offset-4"
          >
            See what&apos;s coming up
          </Link>
        </p>
      )}

      <div className="mt-9 grid gap-10 md:grid-cols-[1fr_320px] md:gap-14">
        <section className="min-w-0">
          <p className="eyebrow">{isDeal ? "Local deal" : listing.category}</p>
          <h1 className="mt-4 font-display text-4xl leading-[1.1] tracking-tight sm:text-5xl">
            {listing.title}
          </h1>

          <div className="mt-7 flex flex-wrap gap-3">
            <SaveButton id={listing.id} />
            <PlanButton id={listing.id} />
          </div>

          <p className="mt-9 max-w-2xl whitespace-pre-line leading-8 text-charcoal">
            {listing.description ||
              "More details about this listing will be available soon."}
          </p>
        </section>

        <aside className="h-fit rounded-3xl border border-sand bg-paper p-6 shadow-card sm:p-7">
          <p className="font-display text-2xl">{formatPrice(listing)}</p>
          <span className="bg-metallic mt-4 block h-0.5 w-10 rounded-full" />

          <dl className="mt-5 space-y-5 text-sm leading-6">
            <div>
              <dt className="font-medium">When</dt>
              <dd className="mt-1 text-muted">
                {formatEventDate(listing.start_at)}
                {listing.end_at && (
                  <span className="block">
                    Ends {formatEventDate(listing.end_at)}
                  </span>
                )}
              </dd>
            </div>
            <div>
              <dt className="font-medium">Where</dt>
              <dd className="mt-1 text-muted">{formatLocation(listing)}</dd>
            </div>
          </dl>

          {listing.source_url ? (
            <a
              href={listing.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary mt-7 w-full"
            >
              View original listing
              <ArrowOutIcon className="h-4 w-4" />
            </a>
          ) : (
            <p className="mt-7 text-sm text-muted">
              Original event link not available yet.
            </p>
          )}
        </aside>
      </div>
    </main>
  );
}

function LoadingEvent() {
  return (
    <main className="mx-auto max-w-6xl px-5 pt-16 sm:px-8">
      <div className="h-72 animate-pulse rounded-3xl bg-cream sm:h-[28rem]" />
      <p className="mt-8 text-sm text-muted">Loading event...</p>
    </main>
  );
}

export default function EventDetailsPage() {
  return (
    <Suspense fallback={<LoadingEvent />}>
      <EventDetailsContent />
    </Suspense>
  );
}
