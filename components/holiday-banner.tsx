import Image from "next/image";
import Link from "next/link";

// Temporary Christmas feature for Discover. The glove's sleeve is cut off at
// the right of the photo, so it stays flush with the banner's right edge.
export function HolidayBanner({
  hasHolidayPlans,
  onExplore,
}: {
  hasHolidayPlans: boolean;
  onExplore: () => void;
}) {
  return (
    <section
      aria-labelledby="holiday-title"
      className="section-gap mx-auto max-w-7xl px-5 sm:px-8"
    >
      <div className="relative overflow-hidden rounded-3xl border border-sand bg-cream shadow-card sm:flex sm:min-h-[24rem] sm:items-center">
        <div className="relative z-10 p-7 sm:w-1/2 sm:p-10 lg:p-16">
          <p className="eyebrow">The Holiday Edit</p>
          <h2 id="holiday-title" className="mt-4 type-section">
            A little <em className="text-metallic pr-1">Christmas magic</em>
          </h2>
          <p className="mt-4 max-w-sm leading-7 text-muted">
            Merry little plans around Atlanta, gathered in one place.
          </p>

          {hasHolidayPlans ? (
            <button
              type="button"
              onClick={onExplore}
              className="btn-primary mt-7"
            >
              See holiday plans
            </button>
          ) : (
            <Link href="/calendar" className="btn-primary mt-7">
              Browse the calendar
            </Link>
          )}
        </div>

        <Image
          src="/seasonal/holiday-glove.webp"
          alt=""
          width={819}
          height={800}
          unoptimized
          className="pointer-events-none -mt-6 ml-auto mb-5 h-auto w-[76%] max-w-80 select-none sm:absolute sm:right-0 sm:top-1/2 sm:m-0 sm:w-[46%] sm:max-w-[22rem] sm:-translate-y-1/2"
        />
      </div>
    </section>
  );
}
