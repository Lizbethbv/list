"use client";

import { CheckIcon, HeartIcon, PlusIcon } from "@/components/icons";
import { togglePlanned, usePlan } from "@/lib/plan";
import { toggleSavedId, useSavedIds } from "@/lib/saved";

// Round heart that sits on top of a photo.
export function SaveHeart({ id, title }: { id: string; title: string }) {
  const { savedIds } = useSavedIds();
  const saved = savedIds.includes(id);

  return (
    <button
      type="button"
      onClick={() => toggleSavedId(id)}
      aria-pressed={saved}
      aria-label={`Save ${title}`}
      className={`flex h-10 w-10 items-center justify-center rounded-full shadow-sm backdrop-blur transition hover:scale-105 ${
        saved ? "bg-ink text-gold-light" : "bg-paper/90 text-ink"
      }`}
    >
      <HeartIcon filled={saved} className="h-[18px] w-[18px]" />
    </button>
  );
}

export function SaveButton({ id }: { id: string }) {
  const { savedIds } = useSavedIds();
  const saved = savedIds.includes(id);

  return (
    <button
      type="button"
      onClick={() => toggleSavedId(id)}
      aria-pressed={saved}
      className="btn-secondary"
    >
      <HeartIcon filled={saved} className="h-4 w-4 text-gold-deep" />
      {saved ? "Saved" : "Save"}
    </button>
  );
}

export function PlanButton({ id }: { id: string }) {
  const { items } = usePlan();
  const planned = items.some((item) => item.id === id);

  return (
    <button
      type="button"
      onClick={() => togglePlanned(id)}
      aria-pressed={planned}
      className="btn-secondary"
    >
      {planned ? (
        <CheckIcon className="h-4 w-4 text-gold-deep" />
      ) : (
        <PlusIcon className="h-4 w-4 text-gold-deep" />
      )}
      {planned ? "In your plan" : "Add to plan"}
    </button>
  );
}
