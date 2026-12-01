"use client";

import { PlusIcon } from "@/components/icons";
import { ListingImage } from "@/components/listing-image";
import { ArchLine, SteppedDivider } from "@/components/ornaments";

export type ShelfCollection = {
  id: string;
  name: string;
  count: number;
  covers: (string | null)[];
};

// An arched cover for each collection, plus a tile to start another.
export function CollectionShelf({
  collections,
  activeId,
  onChoose,
  onNew,
}: {
  collections: ShelfCollection[];
  activeId: string | null;
  onChoose: (id: string | null) => void;
  onNew: () => void;
}) {
  return (
    <section aria-labelledby="collections-title" className="mb-10">
      <h2 id="collections-title" className="type-feature">
        Your collections
      </h2>

      <ul className="no-scrollbar -mx-5 mt-3 flex snap-x scroll-px-5 gap-4 overflow-x-auto px-5 py-2 sm:-mx-8 sm:scroll-px-8 sm:gap-5 sm:px-8">
        {collections.map(({ id, name, count, covers }) => {
          const active = id === activeId;

          return (
            <li key={id} className="w-36 shrink-0 snap-start sm:w-44">
              <button
                type="button"
                onClick={() => onChoose(active ? null : id)}
                aria-pressed={active}
                className="group block w-full text-left"
              >
                <span
                  aria-hidden="true"
                  className={`arch block border p-1.5 transition-colors duration-300 ${
                    active
                      ? "border-ink"
                      : "border-gold/60 group-hover:border-gold"
                  }`}
                >
                  <Cover covers={covers} />
                </span>
                <span className="mt-3 block truncate text-center type-card">
                  {name}
                </span>
                <span className="block text-center text-sm text-muted">
                  {count} {count === 1 ? "listing" : "listings"}
                </span>
              </button>
            </li>
          );
        })}

        <li className="w-36 shrink-0 snap-start sm:w-44">
          <button
            type="button"
            onClick={onNew}
            className="group block w-full text-left"
          >
            <span
              aria-hidden="true"
              className="arch block border border-dashed border-gold/70 p-1.5 transition-colors duration-300 group-hover:border-gold-deep"
            >
              <span className="arch plaster relative flex aspect-[3/4] items-center justify-center bg-cream text-gold-deep">
                <ArchLine className="absolute inset-x-[16%] bottom-0 h-[78%]" />
                <PlusIcon className="relative h-6 w-6 translate-y-2" />
              </span>
            </span>
            <span className="mt-3 block text-center type-card">
              New collection
            </span>
          </button>
        </li>
      </ul>

      <SteppedDivider className="mx-auto mt-6" />
    </section>
  );
}

// One photo fills the arch; with three or more, two sit along the base.
function Cover({ covers }: { covers: (string | null)[] }) {
  const [first = null, ...rest] = covers.slice(0, 3);
  const split = rest.length === 2;

  return (
    <span className="arch grid aspect-[3/4] grid-cols-2 grid-rows-3 gap-1 overflow-hidden">
      <span
        className={`relative col-span-2 overflow-hidden bg-cream ${
          split ? "row-span-2" : "row-span-3"
        }`}
      >
        <ListingImage src={first} title="" category="LIZT" sizes="400px" />
      </span>
      {split &&
        rest.map((src, index) => (
          <span key={index} className="relative overflow-hidden bg-cream">
            <ListingImage src={src} title="" category=" " sizes="200px" />
          </span>
        ))}
    </span>
  );
}
