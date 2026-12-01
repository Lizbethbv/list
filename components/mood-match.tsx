"use client";

import { useState } from "react";
import { CardRow, ListingSpread } from "@/components/home-section";
import {
  GlassIcon,
  LeafIcon,
  MountainIcon,
  SparkleIcon,
  SunIcon,
  TagIcon,
} from "@/components/icons";
import type { Listing } from "@/lib/listings";
import { matchMood, MOODS, type MoodId } from "@/lib/moods";

const ICONS = {
  "go-out": GlassIcon,
  relax: LeafIcon,
  adventurous: MountainIcon,
  "save-money": TagIcon,
  different: SparkleIcon,
  productive: SunIcon,
} satisfies Record<MoodId, unknown>;

// One mood isn't a choice, so the section needs at least two.
const MIN_MOODS = 2;

export function MoodMatch({
  listings,
  familiar,
  now,
  onOpen,
}: {
  listings: Listing[];
  // Categories the visitor has already saved or planned.
  familiar: Set<string>;
  now: Date | null;
  onOpen: (listing: Listing) => void;
}) {
  // The matches are fixed when a mood is picked. Otherwise saving a card
  // under "Something different" would make it disappear.
  const [picked, setPicked] = useState<{ id: MoodId; ids: string[] } | null>(
    null
  );

  const moods = MOODS.filter(
    (mood) =>
      mood.id === picked?.id ||
      matchMood(mood.id, listings, familiar).length > 0
  );

  if (moods.length < MIN_MOODS) return null;

  const mood = moods.find((item) => item.id === picked?.id);
  const matches = listings.filter((listing) =>
    picked?.ids.includes(listing.id)
  );

  function choose(id: MoodId) {
    if (id === picked?.id) {
      setPicked(null);
      return;
    }
    const ids = matchMood(id, listings, familiar).map((item) => item.id);
    setPicked({ id, ids });
  }

  return (
    <section
      aria-labelledby="mood-title"
      className="section-gap mx-auto max-w-7xl px-5 sm:px-8"
    >
      <div className="text-center">
        <p className="eyebrow">LIZT Mood Match</p>
        <h2 id="mood-title" className="mt-3 type-section">
          What are you in the <em>mood</em> for?
        </h2>
      </div>

      <div className="mx-auto mt-7 flex max-w-4xl flex-wrap items-start justify-center gap-x-3 gap-y-5 sm:gap-x-5">
        {moods.map(({ id, label }) => {
          const Icon = ICONS[id];
          const active = id === picked?.id;

          return (
            <button
              key={id}
              type="button"
              onClick={() => choose(id)}
              aria-pressed={active}
              className="group w-[calc((100%-1.5rem)/3)] max-w-28 text-center sm:w-32 sm:max-w-none"
            >
              <span
                className={`mx-auto block w-full rounded-t-full border p-1.5 transition-colors duration-300 ${
                  active
                    ? "border-ink"
                    : "border-gold/60 group-hover:border-gold"
                }`}
              >
                <span
                  className={`flex aspect-[5/6] items-center justify-center rounded-t-full transition-colors duration-300 ${
                    active
                      ? "bg-ink text-gold-light"
                      : "bg-cream text-gold-deep group-hover:bg-gold-light/50"
                  }`}
                >
                  <Icon className="h-8 w-8 translate-y-2 sm:h-9 sm:w-9" />
                </span>
              </span>
              <span
                className={`mt-3 block text-sm leading-snug ${
                  active ? "font-medium text-ink" : "text-charcoal"
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>

      <div aria-live="polite">
        {mood && (
          <div className="mt-10">
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
              <div>
                <h3 className="type-feature">{mood.heading}</h3>
                <p className="mt-1.5 text-sm text-muted">
                  {mood.description}{" "}
                  {matches.length === 1
                    ? "1 match."
                    : `${matches.length} matches.`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPicked(null)}
                className="min-h-10 text-sm text-muted link-gold"
              >
                Clear mood
              </button>
            </div>

            {matches.length === 1 ? (
              <div className="mt-7">
                <ListingSpread
                  listing={matches[0]}
                  now={now}
                  onOpen={() => onOpen(matches[0])}
                />
              </div>
            ) : (
              <CardRow listings={matches} now={now} onOpen={onOpen} />
            )}
          </div>
        )}
      </div>
    </section>
  );
}
