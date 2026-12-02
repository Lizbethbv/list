import { DEFAULT_CITY, findCity, type City } from "@/lib/cities";
import { createLocalStore } from "@/lib/local-store";

/**
 * The visitor's chosen city, remembered in this browser. An unknown or
 * retired city id falls back to the default, so a saved choice can never
 * point at a city LIZT doesn't serve.
 *
 * Listings are not filtered by city yet; this only records the choice.
 */
const store = createLocalStore<string>("lizt-city", DEFAULT_CITY.id, (value) =>
  findCity(value) ? (value as string) : DEFAULT_CITY.id
);

export function useSelectedCity(): City {
  const id = store.useValue();
  return findCity(id) ?? DEFAULT_CITY;
}

export function selectCity(id: string) {
  if (findCity(id)) store.write(id);
}
