"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import { CATEGORY_OPTIONS } from "@/lib/categories";
import { EmptyState } from "@/components/empty-state";
import { FilterChip } from "@/components/filter-chip";
import { HolidayBanner } from "@/components/holiday-banner";
import { HomeHero } from "@/components/home-hero";
import { HomeSection } from "@/components/home-section";
import { ChevronDownIcon, SearchIcon } from "@/components/icons";
import {
  CARD_GRID,
  CardSkeletons,
  ListingCard,
  MOSAIC_GRID,
  mosaicTiles,
} from "@/components/listing-card";
import { ListingDialog } from "@/components/listing-dialog";
import {
  isMultiDay,
  listingCategories,
  runsDuring,
  useNow,
  type Listing,
} from "@/lib/listings";
import { useProfile } from "@/lib/profile";
import { hasExpired } from "@/lib/saved";
import { SEASONAL } from "@/lib/seasonal";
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

function addDays(date: Date, days: number) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

// The days a date shortcut covers, as [from, to).
function dateRange(filter: string, now: Date) {
  const today = startOfDay(now);

  if (filter === "Today") return { from: today, to: addDays(today, 1) };

  if (filter === "Tomorrow") {
    return { from: addDays(today, 1), to: addDays(today, 2) };
  }

  if (filter === "This weekend") {
    const day = now.getDay();
    const saturday = addDays(today, day === 0 ? -1 : 6 - day);
    return { from: saturday, to: addDays(saturday, 2) };
  }

  return null;
}

function startsDuring(listing: Listing, from: Date, to: Date) {
  if (!listing.start_at) return false;
  const start = new Date(listing.start_at);
  return start >= from && start < to;
}

function matchesDate(listing: Listing, filter: string, now: Date) {
  const range = dateRange(filter, now);
  if (!range) return true;
  if (listing.listing_type !== "event") return false;

  return (
    startsDuring(listing, range.from, range.to) ||
    runsDuring(listing, range.from, range.to)
  );
}

function isFreeOrUnder25(listing: Listing) {
  return (
    listing.price_type === "free" ||
    (listing.price_max !== null && listing.price_max < 25)
  );
}

// Below this, a section would only repeat the grid underneath it.
const MIN_SECTION = 2;
const MAX_SECTION = 8;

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

  const liveListings = now
    ? listings.filter((listing) => !hasExpired(listing, now))
    : [];

  // Only offer categories that have something in them right now.
  const liveCategories = new Set(liveListings.flatMap(listingCategories));
  const hasInterests = profile.interests.length > 0;
  const categories = [
    ...(hasInterests ? [FOR_YOU] : []),
    ...CATEGORY_OPTIONS.filter(
      (item) => item === "All" || liveCategories.has(item)
    ),
  ];

  // If the chosen category is no longer offered, show everything.
  const activeCategory = categories.includes(category) ? category : "All";

  const query = search.toLowerCase().trim();
  const filtersActive =
    query !== "" ||
    budget !== "Everything" ||
    activeCategory !== "All" ||
    dateFilter !== "Everything";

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
      (budget === "Under $25" && isFreeOrUnder25(listing));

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

  const waiting = loading || !now;
  const featured =
    liveListings.find((listing) => listing.image_url) ?? liveListings[0];

  const others = liveListings.filter((listing) => listing !== featured);
  const today = now && startOfDay(now);
  const sections =
    !now || !today || filtersActive
      ? []
      : [
          {
            title: "This week",
            description: "Starting in the next seven days.",
            listings: others.filter((listing) =>
              startsDuring(listing, today, addDays(today, 7))
            ),
          },
          {
            title: "Still running",
            description: "Already open. Check the listing for dates and times.",
            listings: others.filter(
              (listing) =>
                isMultiDay(listing) &&
                listing.start_at !== null &&
                new Date(listing.start_at) < today
            ),
          },
          {
            title: "Free & under $25",
            description: "Good plans, gentle on the budget.",
            listings: others.filter(isFreeOrUnder25),
          },
        ]
          .filter((section) => section.listings.length >= MIN_SECTION)
          .map((section) => ({
            ...section,
            listings: section.listings.slice(0, MAX_SECTION),
          }));

  // Without filters, the grid picks up where the cover and sections leave
  // off. Any search or filter lists every match.
  const shownAbove = new Set(
    filtersActive
      ? []
      : [
          ...(featured ? [featured] : []),
          ...sections.flatMap((section) => section.listings),
        ]
  );
  const gridListings = filteredListings.filter(
    (listing) => !shownAbove.has(listing)
  );
  const tiles = mosaicTiles(gridListings.length);

  const total = filteredListings.length;
  const range = now ? dateRange(dateFilter, now) : null;

  // Long runs match a date without our knowing they're open that day.
  function dateNote(listing: Listing) {
    return range && !startsDuring(listing, range.from, range.to)
      ? "Check dates"
      : undefined;
  }

  function resultSummary() {
    if (waiting || error) return "The local lineup";
    const count = `${total} ${total === 1 ? "listing" : "listings"}`;
    if (dateFilter !== "Everything") {
      return `${count}, ${dateFilter.toLowerCase()}`;
    }
    return shownAbove.size > 0
      ? `${count}, including ${shownAbove.size} shown above`
      : count;
  }

  return (
    <main>
      <HomeHero
        featured={featured}
        waiting={waiting && !error}
        now={now}
        onOpen={setSelectedListing}
      >
        <p className="text-base leading-7 text-muted">
          Cute plans, local finds, hidden gems, and things to do. Discover what
          is happening around you without blowing your budget.
        </p>

        <form
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            scrollToDiscover();
          }}
          className="mt-5 flex items-center gap-2 rounded-full border border-sand bg-paper p-1.5 pl-5 shadow-card transition-colors focus-within:border-gold"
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

        <div className="no-scrollbar -mx-5 mt-4 flex gap-2 overflow-x-auto px-5 py-1 sm:mx-0 sm:flex-wrap sm:px-0">
          {shortcuts.map((item) => (
            <FilterChip
              key={item}
              active={
                item === "Free things to do"
                  ? budget === "Free"
                  : dateFilter === item
              }
              onClick={() => handleShortcut(item)}
            >
              {item}
            </FilterChip>
          ))}
        </div>
      </HomeHero>

      {SEASONAL.holidayBanner && (
        <HolidayBanner
          hasHolidayPlans={waiting || liveCategories.has("Holiday")}
          onExplore={() => {
            showEverything();
            setCategory("Holiday");
            scrollToDiscover();
          }}
        />
      )}

      {sections.map(({ title, description, listings: items }) => (
        <HomeSection
          key={title}
          title={title}
          description={description}
          listings={items}
          now={now}
          onOpen={setSelectedListing}
        />
      ))}

      <section
        id="discover"
        className="section-gap mx-auto max-w-7xl scroll-mt-6 px-5 sm:px-8"
      >
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <h2 className="type-section">Find your kind of fun</h2>
            <p aria-live="polite" className="mt-2 text-sm text-muted">
              {resultSummary()}
            </p>
          </div>

          <div className="flex items-center gap-4">
            {filtersActive && (
              <button
                type="button"
                onClick={showEverything}
                className="min-h-10 text-sm text-muted underline decoration-gold underline-offset-4 transition-colors hover:text-ink"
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
          ) : total === 0 ? (
            <EmptyState
              title={
                filtersActive
                  ? "No plans found just yet"
                  : "New plans are on the way"
              }
              description={
                filtersActive
                  ? "Try another date, search term, category, or budget."
                  : "Nothing is listed right now. Check back soon."
              }
            >
              {filtersActive && (
                <button
                  type="button"
                  onClick={showEverything}
                  className="btn-secondary"
                >
                  Show everything
                </button>
              )}
            </EmptyState>
          ) : (
            <div className={MOSAIC_GRID}>
              {gridListings.map((listing, index) => (
                <div key={listing.id} className={tiles[index].span}>
                  <ListingCard
                    listing={listing}
                    now={now}
                    onOpen={() => setSelectedListing(listing)}
                    shape={tiles[index].shape}
                    sizes="(min-width: 1024px) 1000px, 100vw"
                    note={dateNote(listing)}
                  />
                </div>
              ))}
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
