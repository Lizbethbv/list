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

export const CATEGORY_COLORS: Record<string, string> = {
  Career: "bg-amber-100 text-amber-800 border-amber-200",
  Holiday: "bg-green-100 text-green-800 border-green-200",
  "Kid-friendly": "bg-sky-100 text-sky-800 border-sky-200",
  Afterhours: "bg-purple-100 text-purple-800 border-purple-200",
  Recreational: "bg-teal-100 text-teal-800 border-teal-200",
  Dance: "bg-rose-100 text-rose-800 border-rose-200",
  Fitness: "bg-orange-100 text-orange-800 border-orange-200",
  "Arts & Culture": "bg-stone-100 text-stone-800 border-stone-200",
  "Food & Drink": "bg-pink-100 text-pink-800 border-pink-200",
  Music: "bg-indigo-100 text-indigo-800 border-indigo-200",
  Sports: "bg-blue-100 text-blue-800 border-blue-200",
  "Markets & Shopping": "bg-yellow-100 text-yellow-800 border-yellow-200",
};