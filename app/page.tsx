
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Listing = {
  id: string;
  title: string;
  description: string | null;
  category: string;
  listing_type: "event" | "deal";
  start_at: string | null;
  end_at: string | null;
  price_type: "free" | "paid" | "unknown";
  price_min: number | null;
  price_max: number | null;
  address: string | null;
  city: string;
  status: string;
  source_url: string | null;
};

const shortcuts = [
  "Today",
  "Tomorrow",
  "This weekend",
  "Free things to do",
];

function getPriceLabel(listing: Listing) {
  if (listing.price_type === "free") return "Free";
  if (listing.price_type === "unknown") return "Price unknown";
  if (listing.price_max !== null && listing.price_max < 25) {
    return "Under $25";
  }
  if (listing.price_min !== null) return `From $${listing.price_min}`;
  return "Paid";
}

function getTimeLabel(listing: Listing) {
  if (!listing.start_at) return "Time to be announced";

  return new Date(listing.start_at).toLocaleString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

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

function hasExpired(listing: Listing, now: Date) {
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

export default function Home() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [budget, setBudget] = useState("Everything");
  const [category, setCategory] = useState("All");
  const [dateFilter, setDateFilter] = useState("Everything");
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [savedLoaded, setSavedLoaded] = useState(false);
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [selectedListing, setSelectedListing] =
    useState<Listing | null>(null);

  // Restore saved listings from this browser.
  useEffect(() => {
    try {
      const stored = localStorage.getItem("lizt-saved-events");

      if (stored) {
        const parsed: unknown = JSON.parse(stored);

        if (
          Array.isArray(parsed) &&
          parsed.every((id) => typeof id === "string")
        ) {
          setSavedIds(parsed);
        }
      }
    } catch {
      console.error("Could not load saved LIZT listings.");
    } finally {
      setSavedLoaded(true);
    }
  }, []);

  // Persist saved listings when the list changes.
  useEffect(() => {
    if (!savedLoaded) return;

    try {
      localStorage.setItem("lizt-saved-events", JSON.stringify(savedIds));
    } catch {
      console.error("Could not save LIZT listings in this browser.");
    }
  }, [savedIds, savedLoaded]);

  // Fetch approved listings from Supabase.
  useEffect(() => {
    async function loadListings() {
      const { data, error } = await supabase
        .from("listings")
        .select(
          "id, title, description, category, listing_type, start_at, end_at, price_type, price_min, price_max, address, city, status, source_url"
        )
        .eq("status", "approved")
        .order("start_at", {
          ascending: true,
          nullsFirst: false,
        });

      if (error) {
        setError(error.message);
      } else {
        setListings((data ?? []) as Listing[]);
      }

      setLoading(false);
    }

    loadListings();
  }, []);

  function toggleSaved(id: string) {
    setSavedIds((current) =>
      current.includes(id)
        ? current.filter((savedId) => savedId !== id)
        : [...current, id]
    );
  }

  function handleShortcut(item: string) {
    setShowSavedOnly(false);

    if (item === "Free things to do") {
      setBudget("Free");
      setDateFilter("Everything");
    } else {
      setDateFilter(item);
      setBudget("Everything");
    }

    document.getElementById("discover")?.scrollIntoView({
      behavior: "smooth",
    });
  }

  function showEverything() {
    setSearch("");
    setBudget("Everything");
    setCategory("All");
    setDateFilter("Everything");
    setShowSavedOnly(false);
  }

  const categories = [
    "All",
    ...Array.from(
      new Set(listings.map((listing) => listing.category))
    ).filter(Boolean),
  ];

  const now = new Date();

  const filteredListings = listings.filter((listing) => {
    const matchesSearch =
      `${listing.title} ${listing.address ?? ""} ${listing.city} ${listing.category} ${listing.description ?? ""}`
        .toLowerCase()
        .includes(search.toLowerCase().trim());

    const matchesBudget =
      budget === "Everything" ||
      (budget === "Free" && listing.price_type === "free") ||
      (budget === "Under $25" &&
        (listing.price_type === "free" ||
          (listing.price_max !== null && listing.price_max < 25)));

    const matchesCategory =
      category === "All" || listing.category === category;

    const matchesSelectedDate =
      matchesDate(listing, dateFilter, now);

    const matchesSaved =
      !showSavedOnly || savedIds.includes(listing.id);

    return (
      matchesSearch &&
      matchesBudget &&
      matchesCategory &&
      matchesSelectedDate &&
      matchesSaved &&
      !hasExpired(listing, now)
    );
  });

  return (
    <main className="min-h-screen bg-[#faf9f6] text-[#24231f]">
      <header className="border-b border-[#e9e5dc] bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-5">
          <a href="/" className="text-3xl font-black tracking-tight">
            LIZT<span className="text-[#b58b36]">.</span>
          </a>

          <span className="hidden text-sm text-gray-500 sm:block">
            Your city. Your plans. Your LIZT.
          </span>

          <button
            onClick={() => {
              setShowSavedOnly((current) => !current);
              document.getElementById("discover")?.scrollIntoView({
                behavior: "smooth",
              });
            }}
            className={`rounded-full border px-4 py-2.5 text-sm font-semibold transition ${
              showSavedOnly
                ? "border-[#24231f] bg-[#24231f] text-white"
                : "border-[#e5e0d5] bg-white hover:border-[#b58b36]"
            }`}
          >
            ♡ Saved ({savedIds.length})
          </button>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 pb-14 pt-16 sm:pt-24">
        <p className="mb-5 text-xs font-bold uppercase tracking-[0.25em] text-[#987127]">
          ATLANTA, GEORGIA · YOUR CITY GUIDE
        </p>

        <h1 className="max-w-3xl text-5xl font-black leading-[1.08] tracking-tight sm:text-7xl">
          Your next thing
          <br />
          is <span className="text-[#b58b36]">out there.</span>
        </h1>

        <p className="mt-6 max-w-xl text-lg leading-8 text-[#706e67]">
          Cute plans, local finds, hidden gems, and things to do.
          Discover what is happening around you without blowing your budget.
        </p>

        <div className="mt-9 flex max-w-2xl flex-col gap-3 sm:flex-row">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Try rooftop bars, markets, music..."
            aria-label="Search listings"
            className="min-w-0 flex-1 rounded-2xl border border-[#e5e0d5] bg-white px-5 py-4 outline-none transition focus:border-[#b58b36] focus:ring-2 focus:ring-[#b58b36]/15"
          />

          <button
            onClick={() =>
              document.getElementById("discover")?.scrollIntoView({
                behavior: "smooth",
              })
            }
            className="rounded-2xl bg-[#b58b36] px-7 py-4 font-bold text-white transition hover:bg-[#987127]"
          >
            Find my plans
          </button>
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          {shortcuts.map((item) => {
            const active =
              item === "Free things to do"
                ? budget === "Free" && !showSavedOnly
                : dateFilter === item && !showSavedOnly;

            return (
              <button
                key={item}
                onClick={() => handleShortcut(item)}
                aria-pressed={active}
                className={`rounded-full border px-5 py-2.5 text-sm font-medium transition ${
                  active
                    ? "border-[#24231f] bg-[#24231f] text-white"
                    : "border-[#e5e0d5] bg-white hover:border-[#b58b36]"
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
      </section>

      <section id="discover" className="mx-auto max-w-6xl px-6 pb-20">
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[#987127]">
              YOUR LOCAL LINEUP
            </p>

            <h2 className="text-3xl font-extrabold tracking-tight">
              {showSavedOnly ? "Your saved plans." : "Find your kind of fun."}
            </h2>

            <p className="mt-2 text-sm text-[#706e67]">
              {showSavedOnly
                ? "Your bookmarked listings, all in one place."
                : dateFilter === "Everything"
                  ? "Discoveries from the LIZT database."
                  : `Showing: ${dateFilter}`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label htmlFor="budget-filter" className="sr-only">
              Filter by budget
            </label>

            <div className="relative">
              <select
                id="budget-filter"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="min-w-[175px] appearance-none rounded-2xl border border-[#e5e0d5] bg-white py-3.5 pl-4 pr-11 text-sm font-semibold text-[#24231f] shadow-sm outline-none transition hover:border-[#c8b17a] focus:border-[#b58b36] focus:ring-2 focus:ring-[#b58b36]/15"
              >
                <option value="Everything">All budgets</option>
                <option value="Free">Free only</option>
                <option value="Under $25">Under $25</option>
              </select>

              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                fill="none"
                className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#987127]"
              >
                <path
                  d="m5 7.5 5 5 5-5"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <button
              onClick={showEverything}
              className="rounded-2xl border border-[#e5e0d5] bg-transparent px-5 py-3.5 text-sm font-semibold text-[#706e67] transition hover:border-[#b58b36] hover:bg-white hover:text-[#24231f]"
            >
              Show everything
            </button>
          </div>
        </div>

        <div className="mb-8 flex gap-2 overflow-x-auto pb-2">
          {categories.map((item) => (
            <button
              key={item}
              onClick={() => setCategory(item)}
              className={`whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                category === item
                  ? "bg-[#24231f] text-white"
                  : "border border-[#e5e0d5] bg-white hover:border-[#b58b36]"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        {loading && (
          <p className="py-12 text-center text-[#706e67]">
            Finding your next thing...
          </p>
        )}

        {error && (
          <div className="rounded-2xl bg-red-50 p-5 text-red-800">
            Could not load listings: {error}
          </div>
        )}

        {!loading && !error && (
          <>
            <p className="mb-5 text-sm text-[#706e67]">
              {filteredListings.length}{" "}
              {filteredListings.length === 1 ? "listing" : "listings"} found
            </p>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {filteredListings.map((listing) => {
                const isSaved = savedIds.includes(listing.id);

                return (
                  <article
                    key={listing.id}
                    className="overflow-hidden rounded-3xl border border-[#ece7de] bg-white transition hover:-translate-y-1 hover:border-[#d8c28e] hover:shadow-lg"
                  >
                    <div className="relative flex h-40 items-center justify-center bg-[#f0eadc] text-6xl">
                      {listing.listing_type === "deal" ? "✨" : "📍"}

                      <button
                        onClick={() => toggleSaved(listing.id)}
                        aria-label={
                          isSaved ? "Remove saved listing" : "Save listing"
                        }
                        aria-pressed={isSaved}
                        className={`absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full border shadow-sm transition ${
                          isSaved
                            ? "border-[#b58b36] bg-[#b58b36] text-white"
                            : "border-[#e5e0d5] bg-white/95 text-[#24231f] hover:border-[#b58b36]"
                        }`}
                      >
                        <span className="text-xl">
                          {isSaved ? "♥" : "♡"}
                        </span>
                      </button>
                    </div>

                    <div className="p-5">
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold uppercase tracking-wide text-[#987127]">
                          {listing.category}
                        </span>

                        <span className="rounded-full bg-[#f5f1e7] px-3 py-1 text-xs font-bold">
                          {getPriceLabel(listing)}
                        </span>
                      </div>

                      <h3 className="text-lg font-bold leading-snug">
                        {listing.title}
                      </h3>

                      {listing.description && (
                        <p className="mt-2 line-clamp-3 text-sm text-[#706e67]">
                          {listing.description}
                        </p>
                      )}

                      <p className="mt-3 text-sm text-[#706e67]">
                        📍{" "}
                        {listing.address
                          ? `${listing.address}, ${listing.city}`
                          : listing.city}
                      </p>

                      <p className="mt-1 text-sm text-[#706e67]">
                        🕒 {getTimeLabel(listing)}
                      </p>

                      <button
                        onClick={() => setSelectedListing(listing)}
                        className="mt-4 text-sm font-bold text-[#987127] transition hover:text-[#6d5018]"
                      >
                        View details →
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            {filteredListings.length === 0 && (
              <div className="rounded-3xl border border-dashed border-[#d8cfbd] px-5 py-16 text-center">
                <p className="text-2xl font-semibold">
                  {showSavedOnly
                    ? "No saved plans yet."
                    : "No plans found just yet."}
                </p>

                <p className="mt-2 text-sm text-[#706e67]">
                  {showSavedOnly
                    ? "Tap the heart on any listing to save it here."
                    : "Try another date, search term, category, or budget."}
                </p>

                <button
                  onClick={showEverything}
                  className="mt-5 font-semibold text-[#987127] underline"
                >
                  Show everything
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {selectedListing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4"
          onClick={() => setSelectedListing(null)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="listing-title"
            className="my-auto w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <span className="rounded-full bg-[#f5f1e7] px-3 py-1 text-xs font-bold uppercase tracking-wide text-[#987127]">
                {selectedListing.category}
              </span>

              <button
                onClick={() => setSelectedListing(null)}
                aria-label="Close details"
                className="rounded-full px-3 py-1 text-2xl text-[#706e67] hover:bg-[#f5f1e7]"
              >
                ×
              </button>
            </div>

            <h2 id="listing-title" className="mt-5 text-2xl font-black">
              {selectedListing.title}
            </h2>

            <p className="mt-3 text-sm font-semibold text-[#987127]">
              {getPriceLabel(selectedListing)}
            </p>

            {selectedListing.description && (
              <p className="mt-4 whitespace-pre-wrap leading-7 text-[#706e67]">
                {selectedListing.description}
              </p>
            )}

            <div className="mt-5 space-y-3 text-sm text-[#706e67]">
              <p>
                📍{" "}
                {selectedListing.address
                  ? `${selectedListing.address}, ${selectedListing.city}`
                  : selectedListing.city}
              </p>
              <p>🕒 {getTimeLabel(selectedListing)}</p>
            </div>

            <div className="mt-7 flex flex-col gap-3">
              <button
                onClick={() => toggleSaved(selectedListing.id)}
                className="rounded-xl border border-[#e5e0d5] px-5 py-3 font-semibold transition hover:border-[#b58b36] hover:bg-[#faf9f6]"
              >
                {savedIds.includes(selectedListing.id)
                  ? "♥ Saved — remove bookmark"
                  : "♡ Save this listing"}
              </button>

              {selectedListing.source_url && (
                <a
                  href={selectedListing.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl bg-[#b58b36] px-5 py-3 text-center font-bold text-white transition hover:bg-[#987127]"
                >
                  Official event or deal details ↗
                </a>
              )}

              <button
                onClick={() => setSelectedListing(null)}
                className="rounded-xl border border-[#e5e0d5] px-5 py-3 font-semibold hover:bg-[#faf9f6]"
              >
                Back to LIZT
              </button>
            </div>
          </section>
        </div>
      )}

      <footer className="border-t border-[#e9e5dc] bg-white px-6 py-8 text-center">
        <p className="text-xl font-black">
          LIZT<span className="text-[#b58b36]">.</span>
        </p>

        <p className="mt-2 text-sm text-[#706e67]">
          Find your next thing.
        </p>

        <p className="mt-4 text-xs text-[#9b988f]">
          Early prototype · Listings are provided by the LIZT database.
        </p>
      </footer>
    </main>
  );
}
