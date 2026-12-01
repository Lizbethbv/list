"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import {
  ArrowOutIcon,
  ArrowRightIcon,
  ClockIcon,
  CloseIcon,
  PinIcon,
} from "@/components/icons";
import { PlanButton, SaveButton } from "@/components/listing-actions";
import { ListingImage } from "@/components/listing-image";
import {
  formatLocation,
  formatWhen,
  getPriceLabel,
  type Listing,
} from "@/lib/listings";

// A native modal dialog, so the browser handles focus and the Escape key.
export function ListingDialog({
  listing,
  now,
  onClose,
}: {
  listing: Listing;
  now: Date | null;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    const previousOverflow = document.body.style.overflow;

    dialog?.showModal();
    document.body.style.overflow = "hidden";

    return () => {
      dialog?.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby="listing-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        // Only the backdrop: clicks on the content have another target.
        if (event.target === event.currentTarget) onClose();
      }}
      className="m-auto max-h-[92dvh] w-[calc(100%-2rem)] max-w-4xl overflow-y-auto rounded-3xl bg-paper p-0 text-ink shadow-lift backdrop:bg-ink/55 backdrop:backdrop-blur-sm"
    >
      <div className="relative grid md:grid-cols-2">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close details"
          className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-paper/95 shadow-sm transition hover:bg-cream"
        >
          <CloseIcon className="h-[18px] w-[18px]" />
        </button>

        <div className="relative h-48 bg-cream sm:h-72 md:h-auto md:min-h-[32rem]">
          <ListingImage
            src={listing.image_url}
            title={listing.title}
            category={listing.category}
            sizes="(min-width: 768px) 900px, 100vw"
            eager
          />
        </div>

        <div className="flex flex-col p-6 sm:p-9">
          <p className="pr-12 text-sm text-gold-deep">
            {listing.listing_type === "deal" ? "Local deal" : listing.category}
            {" · "}
            {getPriceLabel(listing)}
          </p>

          <h2
            id="listing-title"
            className="mt-3 font-display text-3xl leading-tight"
          >
            {listing.title}
          </h2>

          <div className="mt-5 space-y-2.5 text-sm text-charcoal">
            <p className="flex gap-2.5">
              <ClockIcon className="mt-px h-[18px] w-[18px] text-gold-deep" />
              {formatWhen(listing, now)}
            </p>
            <p className="flex gap-2.5">
              <PinIcon className="mt-px h-[18px] w-[18px] text-gold-deep" />
              {formatLocation(listing)}
            </p>
          </div>

          {listing.description && (
            <p className="mt-5 whitespace-pre-wrap leading-7 text-muted">
              {listing.description}
            </p>
          )}

          <div className="mt-7 grid grid-cols-2 gap-3 whitespace-nowrap [&_.btn-secondary]:px-3 md:mt-auto md:pt-8">
            <SaveButton id={listing.id} />
            <PlanButton id={listing.id} />
            {listing.source_url && (
              <a
                href={listing.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary col-span-2"
              >
                Official details
                <ArrowOutIcon className="h-4 w-4" />
              </a>
            )}
            <Link
              href={`/events/${listing.id}`}
              className="col-span-2 flex items-center justify-center gap-2 py-1.5 text-sm text-muted transition-colors hover:text-ink"
            >
              Open full page
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </dialog>
  );
}
