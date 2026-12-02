"use client";

import { SaveHeart } from "@/components/listing-actions";
import { ListingImage } from "@/components/listing-image";
import { cityFullName } from "@/lib/cities";
import { useSelectedCity } from "@/lib/selected-city";
import { formatPlace, formatWhen, type Listing } from "@/lib/listings";

/**
 * The magazine cover: headline, featured photo, then search. On desktop the
 * headline and search share a row above the photo.
 */
export function HomeHero({
  featured,
  waiting,
  now,
  onOpen,
  children,
}: {
  featured: Listing | undefined;
  waiting: boolean;
  now: Date | null;
  onOpen: (listing: Listing) => void;
  children: React.ReactNode;
}) {
  const city = useSelectedCity();
  const photoClass =
    "relative h-[22rem] rounded-3xl bg-cream sm:h-96 lg:col-span-2 lg:row-start-2 lg:h-[29rem]";

  return (
    <section className="mx-auto grid max-w-7xl gap-x-16 gap-y-6 px-5 pt-7 sm:gap-y-9 sm:px-8 sm:pt-12 lg:grid-cols-[1fr_30rem] lg:items-end">
      <div className="min-w-0">
        <p className="eyebrow">
          {cityFullName(city)} · Your city guide
        </p>
        <h1 className="mt-3 type-hero sm:mt-5">
          Your next thing is{" "}
          {/* Padding keeps the italic's edges inside the gradient. */}
          <em className="text-metallic -mr-2 pb-2 pr-2">out there.</em>
        </h1>
      </div>

      {waiting ? (
        <div aria-hidden="true" className={`${photoClass} animate-pulse`} />
      ) : featured ? (
        <article
          className={`${photoClass} group overflow-hidden shadow-lift max-sm:bg-paper`}
        >
          {/* On phones the photo stops short so the caption clears it. */}
          <div className="absolute inset-x-0 bottom-28 top-0 overflow-hidden sm:bottom-0">
            <ListingImage
              src={featured.image_url}
              title={featured.title}
              category={featured.category}
              sizes="(min-width: 1280px) 1216px, 150vw"
              eager
              className="transition-transform duration-1000 group-hover:scale-[1.02]"
            />
          </div>
          <div className="absolute right-3 top-3 z-10 sm:right-5 sm:top-5">
            <SaveHeart id={featured.id} title={featured.title} />
          </div>
          <div className="absolute inset-x-3 bottom-1 rounded-2xl bg-paper p-4 sm:bottom-5 sm:left-5 sm:right-auto sm:max-w-md sm:p-6">
            <span className="gold-rule mb-3" />
            <h2 className="type-feature">
              <button
                type="button"
                onClick={() => onOpen(featured)}
                className="text-left after:absolute after:-inset-[1500px] after:content-['']"
              >
                <span className="line-clamp-2">{featured.title}</span>
              </button>
            </h2>
            <p className="mt-1.5 text-sm text-charcoal">
              {formatWhen(featured, now)}
            </p>
            <p className="text-sm text-muted">{formatPlace(featured)}</p>
          </div>
        </article>
      ) : null}

      <div className="min-w-0 lg:col-start-2 lg:row-start-1">{children}</div>
    </section>
  );
}
