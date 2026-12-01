import { SEASONAL } from "@/lib/seasonal";

/**
 * Category colors for the calendar, one set per season. To add a season,
 * copy a set, rename it, and choose it in lib/seasonal.ts. These color the
 * calendar only and are not part of the LIZT palette.
 */
const THEMES = {
  everyday: {
    Music: "#4f5572",
    "Arts & Culture": "#8a7a66",
    "Food & Drink": "#a8705c",
    Sports: "#506a7a",
    Fitness: "#8d9a7b",
    Dance: "#a67583",
    Career: "#5f5a52",
    Holiday: "#4d6b57",
    "Kid-friendly": "#8aa3a8",
    Afterhours: "#5d4a63",
    Recreational: "#6f8577",
    "Markets & Shopping": "#b59a6a",
  },

  // Christmas, the holidays, and New Year's.
  holiday: {
    Music: "#6f1d2b", // burgundy
    "Arts & Culture": "#26365c", // midnight
    "Food & Drink": "#c4503f", // cranberry
    Sports: "#4a7a68", // spruce
    Fitness: "#8ba283", // eucalyptus
    Dance: "#96506a", // sugarplum
    Career: "#8e9196", // silver
    Holiday: "#a8161f", // Christmas red
    "Kid-friendly": "#dc8f84", // peppermint
    Afterhours: "#191816", // black tie
    Recreational: "#1f4d3a", // evergreen
    "Markets & Shopping": "#b8923f", // champagne gold
  },
} satisfies Record<string, Record<string, string>>;

export type CalendarTheme = keyof typeof THEMES;

const FALLBACK_COLOR = "#8f897e";

export function categoryColor(category: string) {
  const colors: Record<string, string> = THEMES[SEASONAL.calendarTheme];
  return colors[category] ?? FALLBACK_COLOR;
}
