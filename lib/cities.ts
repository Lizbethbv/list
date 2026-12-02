/**
 * The cities LIZT serves. Add a city here when it launches; only list
 * cities that people can really use. The selector in the header picks up
 * new entries automatically.
 */
export type City = {
  id: string;
  name: string;
  state: string;
  stateCode: string;
};

export const CITIES: City[] = [
  { id: "atlanta", name: "Atlanta", state: "Georgia", stateCode: "GA" },
];

// Used before a visitor has chosen, and wherever the server renders.
export const DEFAULT_CITY = CITIES[0];

// Kept for the server-rendered layout (page description and footer).
export const CURRENT_CITY = DEFAULT_CITY;

export function findCity(id: unknown): City | undefined {
  return CITIES.find((city) => city.id === id);
}

// "Atlanta, GA"
export function cityLabel(city: City) {
  return `${city.name}, ${city.stateCode}`;
}

// "Atlanta, Georgia"
export function cityFullName(city: City) {
  return `${city.name}, ${city.state}`;
}
