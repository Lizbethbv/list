"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import { CATEGORY_OPTIONS } from "@/lib/categories";
import { ChevronDownIcon, SearchIcon } from "@/components/icons";
import {
  CARD_GRID,
  CardSkeletons,
  ListingCard,
} from "@/components/listing-card";
import { ListingDialog } from "@/components/listing-dialog";
import { ListingImage } from "@/components/listing-image";
import {
  formatVenue,
  formatWhen,
  listingCategories,
  useNow,
  type Listing,
} from "@/lib/listings";
import { useProfile } from "@/lib/profile";
import { hasExpired } from "@/lib/saved";
import { supabase } from "@/lib/supabase";

const FOR_YOU = "For you";

const shortcuts = [
  "Today",
  "Tomorrow",
  "This weekend",
  "Free things to do",
];

function startOfDay(date: Date) {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  return result;
}

function isSameDay(first: Date, second: Date) {
  return (
    first.getFullYear() === second.getFullYear() &&
    first.getMonth() === second.getMonth() &&
    first.getDate() === second.getDate()
  );
}

function matchesDate(listing: Listing, filter: string, now: Date) {
  if (filter === "Everything" || filter === "Free things to do") {
    return true;
  }

  if (listing.listing_type !== "event" || !listing.start_at) {
    return false;
  }

  const eventDate = new Date(listing.start_at);
  if (Number.isNaN(eventDate.getTime())) return false;

  if (filter === "Today") {
    return isSameDay(eventDate, now);
  }

  if (filter === "Tomorrow") {
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    return isSameDay(eventDate, tomorrow);
  }

  if (filter === "This weekend") {
    const day = now.getDay();
    const saturday = startOfDay(now);

    if (day === 0) {
      saturday.setDate(saturday.getDate() - 1);
    } else {
      saturday.setDate(saturday.getDate() + ((6 - day) % 7));
    }

    const sunday = new Date(saturday);
    sunday.setDate(sunday.getDate() + 1);

    const eventDay = startOfDay(eventDate);

    return (
      eventDay.getTime() >= saturday.getTime() &&
      eventDay.getTime() <= sunday.getTime()
    );
  }

  return true;
}

function scrollToDiscover() {
  document.getElementById("discover")?.scrollIntoView({ behavior: "smooth" });
}

export default function Home() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [budget, setBudget] = useState("Everything");
  const [category, setCategory] = useState("All");
  const [dateFilter, setDateFilter] = useState("Everything");
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const { profile } = useProfile();
  const now = useNow();

  // Next keeps this page alive when you navigate away. Close the pop-up so
  // it isn't still open when you come back.
  useLayoutEffect(() => {
    return () => setSelectedListing(null);
  }, []);

  // Fetch approved listings from Supabase.
  useEffect(() => {
    async function loadListings() {
      const { data, error } = await supabase
        .from("listings")
        .select(
          "id, title, description, image_url, category, categories, listing_type, start_at, end_at, price_type, price_min, price_max, address, city, status, source_url"
        )
        .eq("status", "approved")
        .order("start_at", {
          ascending: true,
          nullsFirst: false,
        });

      if (error) {
        setError(error.message);
      } else {
        setError("");
        setListings((data ?? []) as Listing[]);
      }

      setLoading(false);
    }

    loadListings();
  }, []);

  function handleShortcut(item: string) {
    if (item === "Free things to do") {
      setBudget("Free");
      setDateFilter("Everything");
    } else {
      setDateFilter(item);
      setBudget("Everything");
    }

    scrollToDiscover();
  }

  function showEverything() {
    setSearch("");
    setBudget("Everything");
    setCategory("All");
    setDateFilter("Everything");
  }

  const query = search.toLowerCase().trim();
  const hasInterests = profile.interests.length > 0;
  const categories = hasInterests
    ? [FOR_YOU, ...CATEGORY_OPTIONS]
    : CATEGORY_OPTIONS;

  // If the interests were cleared while "For you" was on, show everything.
  const activeCategory =
    category === FOR_YOU && !hasInterests ? "All" : category;

  const filtersActive =
    query !== "" ||
    budget !== "Everything" ||
    activeCategory !== "All" ||
    dateFilter !== "Everything";

  const liveListings = now
    ? listings.filter((listing) => !hasExpired(listing, now))
    : [];

  const filteredListings = liveListings.filter((listing) => {
    const itsCategories = listingCategories(listing);

    const matchesSearch = [
      listing.title,
      listing.address,
      listing.city,
      ...itsCategories,
      listing.description,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(query);

    const matchesBudget =
      budget === "Everything" ||
      (budget === "Free" && listing.price_type === "free") ||
      (budget === "Under $25" &&
        (listing.price_type === "free" ||
          (listing.price_max !== null && listing.price_max < 25)));

    const matchesCategory =
      activeCategory === "All" ||
      (activeCategory === FOR_YOU
        ? itsCategories.some((item) => profile.interests.includes(item))
        : itsCategories.includes(activeCategory));

    return (
      matchesSearch &&
      matchesBudget &&
      matchesCategory &&
      (!now || matchesDate(listing, dateFilter, now))
    );
  });

  const featured =
    liveListings.find((listing) => listing.image_url) ?? liveListings[0];
  const waiting = loading || !now;

  return (
    <main>
      <section className="mx-auto grid max-w-7xl gap-10 px-5 pb-14 pt-10 sm:px-8 sm:pt-16 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-16 lg:pb-20">
        <div className="min-w-0">
          <p className="eyebrow">Atlanta, Georgia</p>

          <h1 className="mt-5 font-display text-5xl leading-[1.04] tracking-tight sm:text-7xl">
            Your next thing is{" "}
            {/* Padding keeps the italic's edges inside the gradient. */}
            <em className="text-metallic -mr-2 pb-2 pr-2">out there.</em>
          </h1>

          <p className="mt-6 max-w-lg text-base leading-7 text-muted sm:text-lg sm:leading-8">
            Cute plans, local finds, hidden gems, and things to do. Discover
            what is happening around you without blowing your budget.
          </p>

          <form
            role="search"
            onSubmit={(event) => {
              event.preventDefault();
              scrollToDiscover();
            }}
            className="mt-8 flex max-w-xl items-center gap-2 rounded-full border border-sand bg-paper p-1.5 pl-5 shadow-card transition-colors focus-within:border-gold"
          >
            <SearchIcon className="h-[18px] w-[18px] text-muted" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Pilates, markets, live music"
              aria-label="Search listings"
              className="min-w-0 flex-1 bg-transparent py-2.5 text-base outline-none placeholder:text-muted"
            />
            <button type="submit" className="btn-primary px-5 sm:px-6">
              <span className="sm:hidden">Find</span>
              <span className="hidden sm:inline">Find my plans</span>
            </button>
          </form>

          <div className="no-scrollbar -mx-5 mt-5 flex gap-2 overflow-x-auto px-5 py-1 sm:mx-0 sm:flex-wrap sm:px-0">
            {shortcuts.map((item) => {
              const active =
                item === "Free things to do"
                  ? budget === "Free"
                  : dateFilter === item;

              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => handleShortcut(item)}
                  aria-pressed={active}
                  className={`whitespace-nowrap rounded-full border px-4 py-2 text-sm transition-colors ${
                    active
                      ? "border-ink bg-ink text-ivory"
                      : "border-sand text-charcoal hover:border-gold"
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        {waiting && !error ? (
          <div
            aria-hidden="true"
            className="aspect-square animate-pulse rounded-3xl bg-cream lg:aspect-[4/5]"
          />
        ) : featured ? (
          <article className="group relative aspect-square overflow-hidden rounded-3xl bg-cream shadow-lift lg:aspect-[4/5]">
            <ListingImage
              src={featured.image_url}
              title={featured.title}
              category={featured.category}
              sizes="(min-width: 1024px) 1000px, 150vw"
              eager
              className="transition-transform duration-1000 group-hover:scale-[1.02]"
            />
            <div className="absolute inset-x-3 bottom-3 rounded-2xl bg-paper p-4 sm:inset-x-5 sm:bottom-5 sm:p-6">
              <span className="bg-metallic mb-3 block h-0.5 w-10 rounded-full" />
              <h2 className="font-display text-xl leading-snug sm:text-2xl">
                <button
                  type="button"
                  onClick={() => setSelectedListing(featured)}
                  className="text-left after:absolute after:-inset-[999px] after:content-['']"
                >
                  {featured.title}
                </button>
              </h2>
              <p className="mt-1 text-sm text-muted">
                {formatWhen(featured, now)}, {formatVenue(featured)}
              </p>
            </div>
          </article>
        ) : null}
      </section>

      <section
        id="discover"
        className="mx-auto max-w-7xl scroll-mt-16 px-5 pt-8 sm:px-8"
      >
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <h2 className="font-display text-3xl tracking-tight sm:text-4xl">
              Find your kind of fun
            </h2>
            <p aria-live="polite" className="mt-2 text-sm text-muted">
              {waiting || error
                ? "The local lineup"
                : `${filteredListings.length} ${
                    filteredListings.length === 1 ? "listing" : "listings"
                  }${dateFilter === "Everything" ? "" : `, ${dateFilter.toLowerCase()}`}`}
            </p>
          </div>

          <div className="flex items-center gap-4">
            {filtersActive && (
              <button
                type="button"
                onClick={showEverything}
                className="text-sm text-muted underline decoration-gold underline-offset-4 transition-colors hover:text-ink"
              >
                Show everything
              </button>
            )}

            <div className="relative">
              <select
                value={budget}
                onChange={(event) => setBudget(event.target.value)}
                aria-label="Filter by budget"
                className="appearance-none rounded-full border border-sand bg-paper py-2.5 pl-4 pr-10 text-sm transition-colors hover:border-gold"
              >
                <option value="Everything">All budgets</option>
                <option value="Free">Free only</option>
                <option value="Under $25">Under $25</option>
              </select>
              <ChevronDownIcon className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gold-deep" />
            </div>
          </div>
        </div>

        <div className="no-scrollbar -mx-5 mt-6 flex gap-6 overflow-x-auto border-b border-sand px-5 sm:mx-0 sm:px-0">
          {categories.map((item) => {
            const active = activeCategory === item;

            return (
              <button
                key={item}
                type="button"
                onClick={() => setCategory(item)}
                aria-pressed={active}
                className={`relative whitespace-nowrap py-3 text-sm transition-colors -outline-offset-2 hover:text-ink ${
                  active ? "text-ink" : "text-muted"
                }`}
              >
                {item}
                {active && (
                  <span className="bg-metallic absolute inset-x-0 bottom-0 h-0.5" />
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-8 sm:mt-10">
          {error ? (
            <p
              role="alert"
              className="rounded-2xl border border-sand bg-paper p-6 text-sm text-red-800"
            >
              Could not load listings: {error}
            </p>
          ) : waiting ? (
            <div className={CARD_GRID}>
              <CardSkeletons />
            </div>
          ) : filteredListings.length > 0 ? (
            <div className={`${CARD_GRID} lg:pb-12`}>
              {filteredListings.map((listing) => (
                <ListingCard
                  key={listing.id}
                  listing={listing}
                  now={now}
                  onOpen={() => setSelectedListing(listing)}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-sand bg-paper px-6 py-16 text-center">
              <p className="font-display text-2xl">
                {filtersActive
                  ? "No plans found just yet"
                  : "New plans are on the way"}
              </p>
              <p className="mt-2 text-sm text-muted">
                {filtersActive
                  ? "Try another date, search term, category, or budget."
                  : "Nothing is listed right now. Check back soon."}
              </p>
              {filtersActive && (
                <button
                  type="button"
                  onClick={showEverything}
                  className="btn-secondary mt-6"
                >
                  Show everything
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      {selectedListing && (
        <ListingDialog
          listing={selectedListing}
          now={now}
          onClose={() => setSelectedListing(null)}
        />
      )}
    </main>
  );
}
