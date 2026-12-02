"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { ArrowLeftIcon, ArrowRightIcon } from "@/components/icons";
import { ListingImage } from "@/components/listing-image";
import { PageHeader } from "@/components/page-header";
import { categoryColor } from "@/lib/calendar-themes";
import { CATEGORIES } from "@/lib/categories";
import {
  formatVenue,
  isMultiDay,
  listingCategories,
  useToday,
  type Listing,
} from "@/lib/listings";

type CalendarEvent = Pick<
  Listing,
  | "id"
  | "title"
  | "image_url"
  | "category"
  | "categories"
  | "start_at"
  | "end_at"
  | "address"
  | "city"
  | "source_url"
>;

type View = "Month" | "Week" | "Agenda";

function CategoryDot({ category }: { category: string }) {
  return (
    <span
      aria-hidden="true"
      className="inline-block h-2 w-2 shrink-0 rounded-full"
      style={{ backgroundColor: categoryColor(category) }}
    />
  );
}

function dateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function sameDay(a: Date, b: Date) {
  return dateKey(a) === dateKey(b);
}

// Event times are Atlanta times, wherever the visitor is.
const TIME_ZONE = "America/New_York";
const DAY_MS = 24 * 60 * 60 * 1000;

const atlantaParts = new Intl.DateTimeFormat("en-US", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

// The Atlanta date of a moment, as YYYY-MM-DD (same format as dateKey).
function atlantaDateKey(value: Date) {
  const parts = Object.fromEntries(
    atlantaParts.formatToParts(value).map((part) => [part.type, part.value])
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}

// The Atlanta dates an event appears on. Events without an end, or shorter
// than a day (including late nights past midnight), stay on their start date.
function eventDateRange(event: CalendarEvent) {
  const start = atlantaDateKey(new Date(event.start_at ?? ""));
  if (!event.end_at || !isMultiDay(event)) return { start, end: start };
  // A run ending exactly at midnight doesn't include that next day.
  const end = atlantaDateKey(new Date(new Date(event.end_at).getTime() - 1));
  return { start, end };
}

// Long seasonal runs, like a holiday light show, get an "Ongoing" label.
function isOngoing(event: CalendarEvent) {
  if (!event.start_at || !event.end_at) return false;
  return (
    new Date(event.end_at).getTime() - new Date(event.start_at).getTime() >=
    7 * DAY_MS
  );
}

function shortAtlantaDate(value: string) {
  return new Date(value).toLocaleDateString("en-US", {
    timeZone: TIME_ZONE,
    month: "short",
    day: "numeric",
  });
}

// Card date text: a range for multi-day runs, otherwise day and time.
function formatEventWhen(event: CalendarEvent, today: Date) {
  if (!event.start_at) return "Date to be announced";

  if (event.end_at && isMultiDay(event)) {
    const { start, end } = eventDateRange(event);
    const todayKey = dateKey(today);
    return start <= todayKey && end >= todayKey
      ? `Now through ${shortAtlantaDate(event.end_at)}`
      : `${shortAtlantaDate(event.start_at)} – ${shortAtlantaDate(event.end_at)}`;
  }

  return new Date(event.start_at).toLocaleString("en-US", {
    timeZone: TIME_ZONE,
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function startOfWeek(date: Date) {
  const result = new Date(date);
  result.setDate(result.getDate() - ((result.getDay() + 6) % 7));
  result.setHours(0, 0, 0, 0);
  return result;
}

function formatTime(value: string | null) {
  if (!value) return "";
  return new Date(value).toLocaleTimeString("en-US", {
    timeZone: TIME_ZONE,
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatLongDate(date: Date) {
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export default function CalendarPage() {
  const today = useToday();

  if (!today) {
    return (
      <main className="mx-auto max-w-7xl px-5 py-24 text-center text-sm text-muted">
        Loading your Atlanta events...
      </main>
    );
  }

  return <Calendar today={today} />;
}

function Calendar({ today }: { today: Date }) {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentDate, setCurrentDate] = useState(today);
  const [selectedDate, setSelectedDate] = useState(today);
  const [view, setView] = useState<View>("Month");
  const [activeCategory, setActiveCategory] = useState("All");

  useEffect(() => {
    async function loadEvents() {
      const { data, error } = await supabase
        .from("listings")
        .select(
          "id, title, image_url, category, categories, start_at, end_at, address, city, source_url"
        )
        .eq("status", "approved")
        .eq("listing_type", "event")
        .not("start_at", "is", null)
        .order("start_at", { ascending: true });

      if (error) {
        setError(error.message);
      } else {
        setEvents((data ?? []) as CalendarEvent[]);
      }

      setLoading(false);
    }

    loadEvents();
  }, []);

  const filteredEvents = useMemo(
    () =>
      activeCategory === "All"
        ? events
        : events.filter((event) =>
            listingCategories(event).includes(activeCategory)
          ),
    [events, activeCategory]
  );

  const monthStart = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth(),
    1
  );

  const monthEnd = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth() + 1,
    1
  );

  const gridStart = startOfWeek(monthStart);

  const monthDays = Array.from({ length: 42 }, (_, index) => {
    const date = new Date(gridStart);
    date.setDate(gridStart.getDate() + index);
    return date;
  });

  const weekStart = startOfWeek(currentDate);

  const weekDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(weekStart);
    date.setDate(weekStart.getDate() + index);
    return date;
  });

  // Each event's Atlanta date range, worked out once per load or filter.
  const datedEvents = useMemo(
    () =>
      filteredEvents
        .filter((event) => event.start_at)
        .map((event) => ({
          event,
          ...eventDateRange(event),
          multiDay: isMultiDay(event),
          // Day order: single-day 0, short multi-day 1, 7+ day runs 2.
          rank: !isMultiDay(event) ? 0 : isOngoing(event) ? 2 : 1,
        })),
    [filteredEvents]
  );

  function eventsForDay(date: Date) {
    const key = dateKey(date);
    // One-off events first, then short runs, then long seasonal runs, so
    // the long runs don't crowd out busy days. Start-time order otherwise.
    return datedEvents
      .filter(({ start, end }) => start <= key && end >= key)
      .sort((a, b) => a.rank - b.rank)
      .map((item) => item.event);
  }

  function dayLabel(date: Date) {
    const count = eventsForDay(date).length;
    return `${formatLongDate(date)}, ${count} ${
      count === 1 ? "event" : "events"
    }`;
  }

  const selectedEvents = eventsForDay(selectedDate);

  // Only offer categories the calendar actually has.
  const usedCategories = new Set(events.flatMap(listingCategories));
  const categories = CATEGORIES.filter((category) =>
    usedCategories.has(category)
  );

  const monthStartKey = dateKey(monthStart);
  const monthEndKey = dateKey(monthEnd);

  // Agenda only: multi-day events that began in an earlier month but run
  // into this one. Month and Week already show them on each of their days.
  const ongoingEvents =
    view === "Agenda"
      ? datedEvents
          .filter(
            ({ start, end, multiDay }) =>
              multiDay && start < monthStartKey && end >= monthStartKey
          )
          .map((item) => item.event)
      : [];

  const monthEvents = datedEvents
    .filter(({ start }) => start >= monthStartKey && start < monthEndKey)
    .map((item) => item.event);

  function changePeriod(direction: number) {
    setCurrentDate((previous) => {
      const next = new Date(previous);

      if (view === "Month" || view === "Agenda") {
        // From the 1st, so Jan 31 doesn't jump past February.
        next.setDate(1);
        next.setMonth(next.getMonth() + direction);
      } else {
        next.setDate(next.getDate() + direction * 7);
      }

      return next;
    });
  }

  function goToToday() {
    setCurrentDate(today);
    setSelectedDate(today);
  }

  const heading =
    view === "Week"
      ? `${weekStart.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        })} – ${weekDays[6].toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })}`
      : currentDate.toLocaleDateString("en-US", {
          month: "long",
          year: "numeric",
        });

  function eventCard(event: CalendarEvent, running = false) {
    return (
      <Link
        key={event.id}
        href={`/events/${event.id}`}
        className="group flex items-center gap-4 panel p-3.5 transition hover:border-gold hover:shadow-card sm:gap-5 sm:p-4"
      >
        <span className="relative h-24 w-20 shrink-0 overflow-hidden rounded-2xl bg-cream sm:h-28 sm:w-24">
          <ListingImage
            src={event.image_url}
            title=""
            category="LIZT"
            sizes="250px"
            className="transition-transform duration-700 group-hover:scale-[1.04]"
          />
        </span>
        <div className="min-w-0 flex-1">
          <span className="flex items-center gap-2 label">
            <CategoryDot category={event.category} />
            {event.category}
          </span>
          <h3 className="mt-1.5 line-clamp-2 type-card">{event.title}</h3>
          <span className="mt-1 block text-sm text-charcoal">
            {isMultiDay(event) || view === "Agenda"
              ? formatEventWhen(event, today)
              : formatTime(event.start_at)}
          </span>
          {isOngoing(event) ? (
            <span className="block text-sm text-gold-deep">Ongoing</span>
          ) : (
            running && (
              <span className="block text-sm text-gold-deep">Check dates</span>
            )
          )}
          <span className="block truncate text-sm text-muted">
            {formatVenue(event)}
          </span>
        </div>
        <ArrowRightIcon className="mr-1 hidden h-4 w-4 text-gold-deep transition-transform group-hover:translate-x-1 sm:block" />
      </Link>
    );
  }

  const chipClass = (active: boolean) =>
    `flex min-h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-4 text-sm transition-colors ${
      active
        ? "border-ink bg-ink text-ivory"
        : "border-sand bg-ivory text-charcoal hover:border-gold"
    }`;

  return (
    <main className="mx-auto max-w-7xl px-5 pt-10 sm:px-8 sm:pt-16">
      <PageHeader
        title="The LIZT Calendar"
        description="Make room for something worth looking forward to."
      />

      <div className="mt-10 flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        <div className="flex items-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => changePeriod(-1)}
            aria-label={view === "Week" ? "Previous week" : "Previous month"}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-sand bg-paper transition-colors hover:border-gold"
          >
            <ArrowLeftIcon className="h-4 w-4" />
          </button>
          <h2
            aria-live="polite"
            className="font-display text-xl sm:text-3xl"
          >
            {heading}
          </h2>
          <button
            type="button"
            onClick={() => changePeriod(1)}
            aria-label={view === "Week" ? "Next week" : "Next month"}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-sand bg-paper transition-colors hover:border-gold"
          >
            <ArrowRightIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={goToToday}
            className="min-h-10 text-sm text-muted link-gold"
          >
            Today
          </button>
          <div className="flex rounded-full border border-sand bg-paper p-1">
            {(["Month", "Week", "Agenda"] as View[]).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setView(option)}
                aria-pressed={view === option}
                className={`min-h-9 rounded-full px-3.5 text-sm transition-colors ${
                  view === option
                    ? "bg-ink text-ivory"
                    : "text-muted hover:text-ink"
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="no-scrollbar -mx-5 mt-6 flex gap-2 overflow-x-auto px-5 py-1 sm:-mx-8 sm:px-8">
        <button
          type="button"
          onClick={() => setActiveCategory("All")}
          aria-pressed={activeCategory === "All"}
          className={chipClass(activeCategory === "All")}
        >
          All events
        </button>
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => setActiveCategory(category)}
            aria-pressed={activeCategory === category}
            className={chipClass(activeCategory === category)}
          >
            <CategoryDot category={category} />
            {category}
          </button>
        ))}
      </div>

      <div className="mt-8">
        {loading && (
          <p className="py-16 text-center text-sm text-muted">
            Loading your Atlanta events...
          </p>
        )}

        {error && (
          <p
            role="alert"
            className="rounded-2xl border border-sand bg-paper p-6 text-sm text-red-800"
          >
            Could not load events: {error}
          </p>
        )}

        {!loading && !error && (
          <>
            {view === "Month" && (
              <div className="overflow-hidden rounded-3xl border border-sand bg-paper shadow-card">
                <div className="grid grid-cols-7 border-b border-sand">
                  {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
                    (day) => (
                      <div
                        key={day}
                        className="py-3 text-center text-xs text-muted"
                      >
                        {day}
                      </div>
                    )
                  )}
                </div>

                {/* 1px gaps over a sand background draw the grid lines. */}
                <div className="grid grid-cols-7 gap-px bg-sand">
                  {monthDays.map((date) => {
                    const dayEvents = eventsForDay(date);
                    const inMonth =
                      date.getMonth() === currentDate.getMonth();
                    const isSelected = sameDay(date, selectedDate);
                    const isToday = sameDay(date, today);

                    return (
                      <button
                        key={dateKey(date)}
                        type="button"
                        onClick={() => setSelectedDate(date)}
                        aria-pressed={isSelected}
                        aria-label={dayLabel(date)}
                        className={`flex min-h-16 min-w-0 flex-col items-center p-1.5 text-left transition-colors -outline-offset-2 sm:min-h-32 sm:items-stretch sm:p-2.5 ${
                          isSelected
                            ? "bg-cream"
                            : inMonth
                              ? "bg-paper hover:bg-ivory"
                              : "bg-ivory hover:bg-cream"
                        }`}
                      >
                        <span
                          className={`flex h-7 w-7 items-center justify-center rounded-full text-sm tabular-nums ${
                            isToday
                              ? "bg-ink text-ivory"
                              : isSelected
                                ? "text-ink ring-1 ring-gold"
                                : inMonth
                                  ? "text-charcoal"
                                  : "text-muted/70"
                          }`}
                        >
                          {date.getDate()}
                        </span>

                        {/* Phones: dots. Larger screens: titles. */}
                        <span className="mt-1.5 flex gap-1 sm:hidden">
                          {dayEvents.slice(0, 3).map((event) => (
                            <CategoryDot
                              key={event.id}
                              category={event.category}
                            />
                          ))}
                        </span>
                        <span className="mt-2 hidden space-y-1.5 sm:block">
                          {dayEvents.slice(0, 2).map((event) => (
                            <span
                              key={event.id}
                              className="flex items-center gap-1.5 text-xs text-charcoal"
                            >
                              <CategoryDot category={event.category} />
                              <span className="truncate">{event.title}</span>
                            </span>
                          ))}
                          {dayEvents.length > 2 && (
                            <span className="block text-xs text-muted">
                              {dayEvents.length - 2} more
                            </span>
                          )}
                        </span>

                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {view === "Week" && (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-7">
                {weekDays.map((date) => {
                  const dayEvents = eventsForDay(date);
                  const isSelected = sameDay(date, selectedDate);

                  return (
                    <button
                      key={dateKey(date)}
                      type="button"
                      onClick={() => setSelectedDate(date)}
                      aria-pressed={isSelected}
                      className={`flex min-w-0 flex-col rounded-2xl border p-4 text-left transition-colors lg:min-h-56 ${
                        isSelected
                          ? "border-gold bg-cream"
                          : "border-sand bg-paper hover:border-gold"
                      }`}
                    >
                      <span className="text-sm text-muted">
                        {date.toLocaleDateString("en-US", {
                          weekday: "long",
                        })}
                      </span>
                      <span className="mb-3 font-display text-3xl">
                        {date.getDate()}
                      </span>

                      {dayEvents.length === 0 ? (
                        <span className="text-sm text-muted">
                          Nothing scheduled
                        </span>
                      ) : (
                        <span className="space-y-2">
                          {dayEvents.map((event) => (
                            <span
                              key={event.id}
                              className="flex items-baseline gap-2 text-sm leading-snug"
                            >
                              <CategoryDot category={event.category} />
                              <span className="line-clamp-3 min-w-0">
                                {event.title}
                              </span>
                            </span>
                          ))}
                        </span>
                      )}

                    </button>
                  );
                })}
              </div>
            )}

            {view === "Agenda" &&
              (monthEvents.length === 0 ? (
                <p className="panel p-8 text-center text-sm text-muted">
                  No events start this month.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {monthEvents.map((event) => eventCard(event))}
                </div>
              ))}

            {view !== "Agenda" && (
              <section className="mt-12">
                <h2 className="type-section">{formatLongDate(selectedDate)}</h2>
                {selectedEvents.length === 0 ? (
                  <p className="mt-3 text-sm text-muted">
                    Nothing starts this day. Explore another date.
                  </p>
                ) : (
                  <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-2">
                    {selectedEvents.map((event) => eventCard(event))}
                  </div>
                )}
              </section>
            )}

            {ongoingEvents.length > 0 && (
              <section className="mt-12">
                <h2 className="type-section">Still running</h2>
                <p className="mt-2 text-sm text-muted">
                  Began earlier and continues into this month.
                </p>
                <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-2">
                  {ongoingEvents.map((event) => eventCard(event, true))}
                </div>
              </section>
            )}

          </>
        )}
      </div>
    </main>
  );
}
