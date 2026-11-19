"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { CATEGORIES, CATEGORY_COLORS } from "@/lib/categories";
import {
  formatLocation,
  listingCategories,
  useToday,
  type Listing,
} from "@/lib/listings";

type CalendarEvent = Pick<
  Listing,
  | "id"
  | "title"
  | "description"
  | "category"
  | "categories"
  | "start_at"
  | "end_at"
  | "address"
  | "city"
  | "source_url"
>;

type View = "Month" | "Week" | "Agenda";

const fallbackColor = "bg-gray-100 text-gray-700 border-gray-200";

function dateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function sameDay(a: Date, b: Date) {
  return dateKey(a) === dateKey(b);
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
      <main className="min-h-screen bg-[#f8f6f1] px-4 py-8 sm:px-6 sm:py-12">
        <p className="py-12 text-center text-sm text-neutral-500">
          Loading your Atlanta events...
        </p>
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
          "id, title, description, category, categories, start_at, end_at, address, city, source_url"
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

  function eventsForDay(date: Date) {
    return filteredEvents.filter(
      (event) =>
        event.start_at &&
        sameDay(new Date(event.start_at), date)
    );
  }

  const selectedEvents = eventsForDay(selectedDate);

  const monthEvents = filteredEvents.filter((event) => {
    if (!event.start_at) return false;
    const date = new Date(event.start_at);
    return date >= monthStart && date < monthEnd;
  });

  function changePeriod(direction: number) {
    setCurrentDate((previous) => {
      const next = new Date(previous);

      if (view === "Month" || view === "Agenda") {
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

  function eventCard(event: CalendarEvent) {
    return (
      <Link
        key={event.id}
        href={`/events/${event.id}`}
        className="block rounded-xl border border-[#eee9df] bg-white p-4 transition hover:border-[#c4a65a] hover:shadow-sm"
      >
        <span
          className={`inline-block rounded-full border px-2.5 py-1 text-[10px] font-medium ${CATEGORY_COLORS[event.category] || fallbackColor}`}
        >
          {event.category}
        </span>

        <h3 className="mt-2 font-serif text-lg">{event.title}</h3>

        {event.start_at && (
          <p className="mt-1 text-sm text-neutral-500">
            {formatTime(event.start_at)}
          </p>
        )}

        <p className="mt-1 text-xs text-neutral-400">
          {formatLocation(event)}
        </p>
      </Link>
    );
  }

  return (
    <main className="min-h-screen bg-[#f8f6f1] px-4 py-8 text-[#171717] sm:px-6 sm:py-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <p className="text-xs uppercase tracking-[0.25em] text-[#a1843c]">
            Atlanta, Georgia · Your city guide
          </p>
          <h1 className="mt-3 font-serif text-4xl sm:text-5xl">
            The LIZT Calendar
          </h1>
          <p className="mt-3 text-sm text-neutral-500">
            Make room for something worth looking forward to.
          </p>
        </div>

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex rounded-full border border-[#e7e0d4] bg-white p-1">
            {(["Month", "Week", "Agenda"] as View[]).map((option) => (
              <button
                key={option}
                onClick={() => setView(option)}
                className={`rounded-full px-4 py-2 text-xs transition ${
                  view === option
                    ? "bg-[#171717] text-white"
                    : "text-neutral-500 hover:text-black"
                }`}
              >
                {option}
              </button>
            ))}
          </div>

          <button
            onClick={goToToday}
            className="rounded-full border border-[#d8cba9] px-4 py-2 text-xs text-[#80682e] transition hover:bg-[#f0eadb]"
          >
            Today
          </button>
        </div>

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-2xl">{heading}</h2>

          <div className="flex gap-2">
            <button
              onClick={() => changePeriod(-1)}
              aria-label="Previous period"
              className="rounded-full border border-[#e7e0d4] bg-white px-4 py-2 hover:bg-[#f0eadb]"
            >
              ←
            </button>
            <button
              onClick={() => changePeriod(1)}
              aria-label="Next period"
              className="rounded-full border border-[#e7e0d4] bg-white px-4 py-2 hover:bg-[#f0eadb]"
            >
              →
            </button>
          </div>
        </div>

        <div className="mb-6 flex flex-wrap gap-2">
          <button
            onClick={() => setActiveCategory("All")}
            className={`rounded-full border px-3 py-2 text-xs ${
              activeCategory === "All"
                ? "border-[#171717] bg-[#171717] text-white"
                : "border-[#e7e0d4] bg-white text-neutral-600"
            }`}
          >
            All events
          </button>

          {CATEGORIES.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`rounded-full border px-3 py-2 text-xs transition ${
                activeCategory === category
                  ? `${CATEGORY_COLORS[category] || fallbackColor} ring-1 ring-current`
                  : "border-[#e7e0d4] bg-white text-neutral-600"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {loading && (
          <p className="py-12 text-center text-sm text-neutral-500">
            Loading your Atlanta events...
          </p>
        )}

        {error && (
          <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
            Could not load events: {error}
          </p>
        )}

        {!loading && !error && (
          <>
            {view === "Month" && (
              <div className="overflow-hidden rounded-2xl border border-[#e7e0d4] bg-white shadow-sm">
                <div className="grid grid-cols-7 border-b border-[#eee9df]">
                  {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
                    (day) => (
                      <div
                        key={day}
                        className="py-3 text-center text-[10px] font-medium uppercase tracking-wider text-neutral-400"
                      >
                        {day}
                      </div>
                    )
                  )}
                </div>

                <div className="grid grid-cols-7">
                  {monthDays.map((date) => {
                    const dayEvents = eventsForDay(date);
                    const inMonth =
                      date.getMonth() === currentDate.getMonth();
                    const isSelected = sameDay(date, selectedDate);
                    const isToday = sameDay(date, today);

                    return (
                      <button
                        key={dateKey(date)}
                        onClick={() => setSelectedDate(date)}
                        className={`min-h-24 border-b border-r border-[#eee9df] p-1.5 text-left transition sm:min-h-32 sm:p-2 ${
                          !inMonth ? "bg-[#faf9f6] text-neutral-300" : ""
                        } ${
                          isSelected ? "bg-[#f5f0e5]" : "hover:bg-[#faf8f3]"
                        }`}
                      >
                        <span
                          className={`flex h-7 w-7 items-center justify-center rounded-full text-xs ${
                            isToday
                              ? "bg-[#171717] text-white"
                              : isSelected
                                ? "bg-[#e9dfc8] text-[#80682e]"
                                : ""
                          }`}
                        >
                          {date.getDate()}
                        </span>

                        <div className="mt-1 space-y-1">
                          {dayEvents.slice(0, 2).map((event) => (
                            <div
                              key={event.id}
                              className={`truncate rounded px-1 py-1 text-[9px] sm:text-[10px] ${
                                CATEGORY_COLORS[event.category] || fallbackColor
                              }`}
                            >
                              {event.title}
                            </div>
                          ))}

                          {dayEvents.length > 2 && (
                            <p className="pl-1 text-[9px] text-neutral-500">
                              +{dayEvents.length - 2} more
                            </p>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {view === "Week" && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {weekDays.map((date) => {
                  const dayEvents = eventsForDay(date);

                  return (
                    <button
                      key={dateKey(date)}
                      onClick={() => setSelectedDate(date)}
                      className={`min-h-36 rounded-2xl border p-4 text-left transition ${
                        sameDay(date, selectedDate)
                          ? "border-[#c4a65a] bg-[#f5f0e5]"
                          : "border-[#e7e0d4] bg-white hover:border-[#c4a65a]"
                      }`}
                    >
                      <p className="text-xs text-neutral-400">
                        {date.toLocaleDateString("en-US", {
                          weekday: "long",
                        })}
                      </p>
                      <p className="mb-3 font-serif text-2xl">
                        {date.getDate()}
                      </p>

                      {dayEvents.length === 0 ? (
                        <p className="text-xs text-neutral-400">
                          Nothing scheduled
                        </p>
                      ) : (
                        <div className ="space-y-2">
                          {dayEvents.map((event) => (
                            <div
                              key={event.id}
                              className={`rounded-lg px-2 py-2 text-xs ${
                                CATEGORY_COLORS[event.category] || fallbackColor
                              }`}
                            >
                              {event.title}
                            </div>
                          ))}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {view === "Agenda" && (
              <div className="space-y-3">
                {monthEvents.length === 0 ? (
                  <p className="rounded-2xl border border-[#e7e0d4] bg-white p-8 text-center text-sm text-neutral-500">
                    No events scheduled for this month.
                  </p>
                ) : (
                  monthEvents.map((event) => (
                    <div key={event.id}>
                      {eventCard(event)}
                    </div>
                  ))
                )}
              </div>
            )}

            {view !== "Agenda" && (
              <section className="mt-8">
                <div className="mb-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-[#a1843c]">
                    Your selected day
                  </p>
                  <h2 className="mt-1 font-serif text-2xl">
                    {formatLongDate(selectedDate)}
                  </h2>
                </div>

                {selectedEvents.length === 0 ? (
                  <p className="rounded-2xl border border-[#e7e0d4] bg-white p-6 text-sm text-neutral-500">
                    Nothing on the calendar for this day yet. Explore another
                    date!
                  </p>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {selectedEvents.map((event) => eventCard(event))}
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </div>
    </main>
  );
}
