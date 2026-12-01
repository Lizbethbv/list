export const CATEGORIES = [
  "Music",
  "Arts & Culture",
  "Food & Drink",
  "Sports",
  "Fitness",
  "Dance",
  "Career",
  "Holiday",
  "Kid-friendly",
  "Afterhours",
  "Recreational",
  "Markets & Shopping",
] as const;

export const CATEGORY_OPTIONS = ["All", ...CATEGORIES];

// Muted accents, shown as small dots beside a category name.
export const CATEGORY_COLORS: Record<string, string> = {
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
};

export const FALLBACK_CATEGORY_COLOR = "#8f897e";
