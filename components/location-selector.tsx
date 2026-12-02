"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { CheckIcon, ChevronDownIcon, PinIcon } from "@/components/icons";
import { CITIES, cityFullName, cityLabel } from "@/lib/cities";
import { selectCity, useSelectedCity } from "@/lib/selected-city";

/**
 * The city switcher in the header. It lists every city in lib/cities.ts,
 * so a new city appears here as soon as it's added there.
 */
export function LocationSelector() {
  const city = useSelectedCity();
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  // Next keeps pages alive when you navigate, so close the menu on the way out.
  useLayoutEffect(() => () => setOpen(false), []);

  useEffect(() => {
    if (!open) return;

    // Start keyboard users on the selected city.
    root.current
      ?.querySelector<HTMLButtonElement>('[role="menuitemradio"][aria-checked="true"]')
      ?.focus();

    function onPointer(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        button.current?.focus();
        return;
      }

      // Arrow keys move between cities.
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      const items = [
        ...(root.current?.querySelectorAll<HTMLButtonElement>(
          '[role="menuitemradio"]'
        ) ?? []),
      ];
      if (items.length === 0) return;
      event.preventDefault();
      const index = items.indexOf(document.activeElement as HTMLButtonElement);
      const step = event.key === "ArrowDown" ? 1 : -1;
      items[(index + step + items.length) % items.length].focus();
    }

    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function choose(id: string) {
    selectCity(id);
    setOpen(false);
    button.current?.focus();
  }

  return (
    <div
      ref={root}
      className="relative shrink-0"
      onBlur={(event) => {
        // Close when focus moves elsewhere, such as tabbing to a page link.
        if (!root.current?.contains(event.relatedTarget as Node | null)) {
          setOpen(false);
        }
      }}
    >
      <button
        ref={button}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={`City: ${cityLabel(city)}. Change city`}
        className={`flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full border bg-paper pl-2.5 pr-3 text-[13px] text-charcoal transition-colors hover:border-gold ${
          open ? "border-gold" : "border-sand"
        }`}
      >
        <PinIcon className="h-4 w-4 text-gold-deep" />
        {cityLabel(city)}
        <ChevronDownIcon
          className={`h-3.5 w-3.5 text-gold transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label="Choose a city"
          className="absolute right-0 top-full z-50 mt-2 w-64 max-w-[calc(100vw-2.5rem)] rounded-2xl border border-sand bg-paper p-2 shadow-lift"
        >
          <p className="px-3 pb-1.5 pt-2 eyebrow">Your city</p>
          {CITIES.map((item) => {
            const selected = item.id === city.id;

            return (
              <button
                key={item.id}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                onClick={() => choose(item.id)}
                className="flex min-h-11 w-full items-center justify-between gap-3 rounded-xl px-3 text-left text-sm text-ink transition-colors hover:bg-cream focus-visible:bg-cream"
              >
                <span className="flex items-center gap-2.5">
                  <PinIcon className="h-4 w-4 text-gold-deep" />
                  {cityFullName(item)}
                </span>
                {selected && <CheckIcon className="h-4 w-4 text-gold-deep" />}
              </button>
            );
          })}
          {CITIES.length === 1 && (
            <p className="mx-3 mb-1 mt-2 border-t border-sand pt-2.5 text-xs leading-5 text-muted">
              LIZT is launching in {CITIES[0].name}. New cities will appear
              here as they open.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
