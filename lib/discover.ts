import {
  isMultiDay,
  listingCategories,
  runsDuring,
  type Listing,
} from "@/lib/listings";

// What Discover needs: the shared columns plus when the listing was added.
export type DiscoverListing = Listing & { created_at: string | null };

export function startOfDay(date: Date) {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  return result;
}

export function addDays(date: Date, days: number) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

// The days a date shortcut covers, as [from, to).
export function dateRange(filter: string, now: Date) {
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

export function startsDuring(
  listing: Pick<Listing, "start_at">,
  from: Date,
  to: Date
) {
  if (!listing.start_at) return false;
  const start = new Date(listing.start_at);
  return start >= from && start < to;
}

export function matchesDate(listing: Listing, filter: string, now: Date) {
  const range = dateRange(filter, now);
  if (!range) return true;
  if (listing.listing_type !== "event") return false;

  return (
    startsDuring(listing, range.from, range.to) ||
    runsDuring(listing, range.from, range.to)
  );
}

export function isFreeOrUnder25(listing: Listing) {
  return (
    listing.price_type === "free" ||
    (listing.price_max !== null && listing.price_max < 25)
  );
}

// --- Editorial sections ---------------------------------------------------

// Filters a section's "See all" button switches on.
export type SectionFilter = { date?: string; budget?: string };

export type EditorialSection = {
  title: string;
  description: string;
  listings: DiscoverListing[];
  filter?: SectionFilter;
  seeAll?: string;
};

// Below this, a section would only repeat the grid underneath it.
const MIN_SECTION = 2;
const MAX_SECTION = 6;
const MAX_SECTIONS = 5;

// Sections never take more than this share, so the main grid stays full.
const MAX_SHARE = 0.6;

const EVENING = 17; // 5 PM
const NEW_DAYS = 14;

/**
 * The homepage's curated sections. Every rule uses real listing data, a
 * section appears only with enough listings, and no listing appears twice.
 */
export function editorialSections(
  listings: DiscoverListing[],
  now: Date
): EditorialSection[] {
  const today = startOfDay(now);
  const tomorrow = addDays(today, 1);
  const weekend = dateRange("This weekend", now);
  const inCategories = (...names: string[]) => (listing: Listing) =>
    listingCategories(listing).some((name) => names.includes(name));

  const candidates: (Omit<EditorialSection, "listings"> & {
    includes: (listing: DiscoverListing) => boolean;
  })[] = [
    {
      title: "Tonight's Plans",
      description: "Starting this evening.",
      filter: { date: "Today" },
      seeAll: "See all today",
      includes: (listing) =>
        startsDuring(listing, today, tomorrow) &&
        new Date(listing.start_at ?? "").getHours() >= EVENING,
    },
    {
      title: "The Weekend Edit",
      description: "Saturday and Sunday around Atlanta.",
      filter: { date: "This weekend" },
      seeAll: "See the whole weekend",
      includes: (listing) =>
        weekend !== null && startsDuring(listing, weekend.from, weekend.to),
    },
    {
      title: "Free Things to Do",
      description: "Good plans that cost nothing.",
      filter: { budget: "Free" },
      seeAll: "See all free",
      includes: (listing) => listing.price_type === "free",
    },
    {
      title: "Under $25",
      description: "Gentle on the budget.",
      filter: { budget: "Under $25" },
      seeAll: "See all under $25",
      includes: isFreeOrUnder25,
    },
    {
      title: "Move Your Body",
      description: "Fitness, sports, and dance.",
      includes: inCategories("Fitness", "Sports", "Dance"),
    },
    {
      title: "Family Fun",
      description: "Good for kids, too.",
      includes: inCategories("Kid-friendly"),
    },
    {
      title: "Still Running",
      description: "Already open. Check the listing for dates and times.",
      includes: (listing) =>
        isMultiDay(listing) && new Date(listing.start_at ?? "") < today,
    },
    {
      title: "This Week",
      description: "Starting in the next seven days.",
      includes: (listing) => startsDuring(listing, today, addDays(today, 7)),
    },
    {
      title: "New in Atlanta",
      description: "Recently added to LIZT.",
      includes: (listing) =>
        listing.created_at !== null &&
        new Date(listing.created_at) >= addDays(now, -NEW_DAYS),
    },
  ];

  const used = new Set<DiscoverListing>();
  const sections: EditorialSection[] = [];
  const limit = Math.floor(listings.length * MAX_SHARE);

  for (const { includes, ...section } of candidates) {
    if (sections.length === MAX_SECTIONS) break;

    const matches = listings
      .filter((listing) => !used.has(listing) && includes(listing))
      .slice(0, Math.min(MAX_SECTION, limit - used.size));

    if (matches.length >= MIN_SECTION) {
      matches.forEach((listing) => used.add(listing));
      sections.push({ ...section, listings: matches });
    }
  }

  return sections;
}
