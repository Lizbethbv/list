import { createLocalStore } from "@/lib/local-store";
import { CATEGORIES } from "@/lib/categories";

export type Profile = { name: string; interests: string[] };

const EMPTY: Profile = { name: "", interests: [] };

const store = createLocalStore<Profile>("lizt-profile", EMPTY, (value) => {
  const saved = (value ?? {}) as Partial<Profile>;
  return {
    name: typeof saved.name === "string" ? saved.name : "",
    interests: Array.isArray(saved.interests)
      ? CATEGORIES.filter((category) => saved.interests?.includes(category))
      : [],
  };
});

export function useProfile() {
  const profile = store.useValue();
  return { profile: profile ?? EMPTY, ready: profile !== null };
}

export function setProfileName(name: string) {
  store.write({ ...store.read(), name });
}

export function toggleInterest(category: string) {
  const profile = store.read();
  store.write({
    ...profile,
    interests: profile.interests.includes(category)
      ? profile.interests.filter((item) => item !== category)
      : [...profile.interests, category],
  });
}
