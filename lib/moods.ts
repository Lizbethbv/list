import { isFreeOrUnder25 } from "@/lib/discover";
import { listingCategories, type Listing } from "@/lib/listings";

/**
 * LIZT Mood Match. Each mood picks from real, live listings by category,
 * price, or words in the listing. Edit the lists below to tune a mood.
 */
export type MoodId =
  | "go-out"
  | "relax"
  | "adventurous"
  | "save-money"
  | "different"
  | "productive";

export type Mood = {
  id: MoodId;
  label: string;
  heading: string;
  description: string;
};

export const MOODS: Mood[] = [
  {
    id: "go-out",
    label: "Go out",
    heading: "Let's go out",
    description: "Music, shows, food, and late nights.",
  },
  {
    id: "relax",
    label: "Relax",
    heading: "Slow it down",
    description: "Sound baths, stretching, and quiet time.",
  },
  {
    id: "adventurous",
    label: "Adventurous",
    heading: "Try something bold",
    description: "Sports, races, and getting outside.",
  },
  {
    id: "save-money",
    label: "Save money",
    heading: "Easy on the wallet",
    description: "Free, or under $25.",
  },
  {
    id: "different",
    label: "Something different",
    heading: "Off your usual path",
    description: "A change from the everyday.",
  },
  {
    id: "productive",
    label: "Productive",
    heading: "Make it count",
    description: "Career and fitness.",
  },
];

const MOOD_CATEGORIES: Partial<Record<MoodId, string[]>> = {
  "go-out": ["Afterhours", "Music", "Dance", "Food & Drink", "Arts & Culture"],
  adventurous: ["Recreational", "Sports"],
  productive: ["Career", "Fitness"],
};

const RELAXING =
  /\b(sound baths?|stretch(ing)?|meditat(e|ion|ive)|yoga|breathwork|restorative)\b/i;

function inCategories(listing: Listing, names: string[]) {
  return listingCategories(listing).some((name) => names.includes(name));
}

// Enough saved or planned categories to know what's usual for someone.
const KNOWS_TASTE = 3;

/**
 * Categories the visitor hasn't saved or planned. Until they've kept a few,
 * only the ones with the fewest listings count as the less usual finds.
 */
function unusualCategories(listings: Listing[], familiar: Set<string>) {
  const counts = new Map<string, number>();
  for (const name of listings.flatMap(listingCategories)) {
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }

  const unfamiliar = [...counts.keys()].filter((name) => !familiar.has(name));
  if (familiar.size >= KNOWS_TASTE) return unfamiliar;

  const fewest = Math.min(...unfamiliar.map((name) => counts.get(name) ?? 0));
  return unfamiliar.filter((name) => counts.get(name) === fewest);
}

export function matchMood<T extends Listing>(
  mood: MoodId,
  listings: T[],
  familiar: Set<string>
): T[] {
  switch (mood) {
    case "relax":
      return listings.filter((listing) =>
        RELAXING.test(`${listing.title} ${listing.description ?? ""}`)
      );
    case "save-money":
      return listings.filter(isFreeOrUnder25);
    case "different": {
      const names = unusualCategories(listings, familiar);
      return listings.filter((listing) =>
        listingCategories(listing).every((name) => names.includes(name))
      );
    }
    default:
      return listings.filter((listing) =>
        inCategories(listing, MOOD_CATEGORIES[mood] ?? [])
      );
  }
}
