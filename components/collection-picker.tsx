"use client";

import { useEffect, useRef, useState } from "react";
import { CheckIcon, CloseIcon } from "@/components/icons";
import { SteppedDivider } from "@/components/ornaments";
import {
  createCollection,
  MAX_NAME,
  NAME_IDEAS,
  toggleInCollection,
  useCollections,
} from "@/lib/collections";

// Choose which collections a saved listing belongs to, or start a new one.
// With no listing, it only creates a collection.
export function CollectionPicker({
  listing,
  onClose,
  onCreated,
}: {
  listing: { id: string; title: string } | null;
  onClose: () => void;
  onCreated?: (id: string) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const { collections } = useCollections();
  const [name, setName] = useState("");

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

  function create(newName: string) {
    const id = createCollection(newName, listing ? [listing.id] : []);
    if (!id) return;

    setName("");
    onCreated?.(id);
    if (!listing) onClose();
  }

  const ideas = NAME_IDEAS.filter(
    (idea) => !collections.some((item) => item.name === idea)
  );

  return (
    <dialog
      ref={ref}
      aria-labelledby="picker-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        // Only the backdrop: clicks on the content have another target.
        if (event.target === event.currentTarget) onClose();
      }}
      className="m-auto max-h-[92dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-3xl bg-paper p-0 text-ink shadow-lift backdrop:bg-ink/55 backdrop:backdrop-blur-sm"
    >
      <div className="p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 id="picker-title" className="type-feature">
              {listing ? "Add to a collection" : "New collection"}
            </h2>
            {listing && (
              <p className="mt-1 truncate text-sm text-muted">
                {listing.title}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="-mr-2 -mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition hover:bg-cream"
          >
            <CloseIcon className="h-[18px] w-[18px]" />
          </button>
        </div>

        <SteppedDivider className="mx-auto mt-5" />

        {listing && collections.length > 0 && (
          <ul className="mt-4 divide-y divide-sand border-y border-sand">
            {collections.map((collection) => {
              const included = collection.listingIds.includes(listing.id);

              return (
                <li key={collection.id}>
                  <button
                    type="button"
                    onClick={() =>
                      toggleInCollection(collection.id, listing.id)
                    }
                    aria-pressed={included}
                    className="flex min-h-13 w-full items-center justify-between gap-4 text-left -outline-offset-2"
                  >
                    <span className="min-w-0 truncate">{collection.name}</span>
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        included
                          ? "border-ink bg-ink text-gold-light"
                          : "border-sand"
                      }`}
                    >
                      {included && <CheckIcon className="h-3.5 w-3.5" />}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        <form
          onSubmit={(event) => {
            event.preventDefault();
            create(name);
          }}
          className="mt-6"
        >
          <label htmlFor="collection-name" className="text-sm text-muted">
            {listing && collections.length > 0
              ? "Or start a new one"
              : "Give it a name"}
          </label>
          <div className="mt-2 flex gap-2">
            <input
              id="collection-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={MAX_NAME}
              autoComplete="off"
              className="min-w-0 flex-1 rounded-xl border border-sand bg-ivory px-4 py-2.5 text-base outline-none transition-colors focus:border-gold"
            />
            <button
              type="submit"
              disabled={!name.trim()}
              className="btn-primary px-5 disabled:opacity-40"
            >
              Create
            </button>
          </div>
        </form>

        {ideas.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {ideas.map((idea) => (
              <button
                key={idea}
                type="button"
                onClick={() => create(idea)}
                className="min-h-10 rounded-full border border-sand px-4 text-sm text-charcoal transition-colors hover:border-gold"
              >
                {idea}
              </button>
            ))}
          </div>
        )}

        {listing && (
          <button
            type="button"
            onClick={onClose}
            className="btn-secondary mt-7 w-full"
          >
            Done
          </button>
        )}
      </div>
    </dialog>
  );
}
