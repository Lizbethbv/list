import { createLocalStore } from "@/lib/local-store";

export type PlanItem = { id: string; note: string };

const store = createLocalStore<PlanItem[]>("lizt-plan", [], (value) =>
  Array.isArray(value)
    ? value
        .filter((item) => item && typeof item.id === "string")
        .map((item) => ({
          id: item.id,
          note: typeof item.note === "string" ? item.note : "",
        }))
    : []
);

export function usePlan() {
  const items = store.useValue();
  return { items: items ?? [], ready: items !== null };
}

export function removeFromPlan(id: string) {
  store.write(store.read().filter((item) => item.id !== id));
}

export function togglePlanned(id: string) {
  const items = store.read();

  if (items.some((item) => item.id === id)) {
    removeFromPlan(id);
  } else {
    store.write([...items, { id, note: "" }]);
  }
}

export function setPlanNote(id: string, note: string) {
  store.write(
    store.read().map((item) => (item.id === id ? { ...item, note } : item))
  );
}
