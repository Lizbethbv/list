
"use client";

import { useState } from "react";

const events = [
  {
    title: "Atlanta Weekend Market",
    category: "Markets",
    price: "Free",
    location: "Old Fourth Ward",
    time: "Saturday · 10 AM",
    emoji: "🌼",
  },
  {
    title: "Rooftop Happy Hour",
    category: "Food & Drinks",
    price: "Under $25",
    location: "Midtown Atlanta",
    time: "Today · 5 PM",
    emoji: "🥂",
  },
  {
    title: "Live Music & Local Artists",
    category: "Music",
    price: "Under $25",
    location: "East Atlanta",
    time: "Friday · 8 PM",
    emoji: "🎶",
  },
  {
    title: "Coffee Shop Study Social",
    category: "Community",
    price: "Free",
    location: "Decatur",
    time: "Sunday · 11 AM",
    emoji: "☕",
  },
];

export default function Home() {
  const [search, setSearch] = useState("");
  const [budget, setBudget] = useState("Everything");
  const [category, setCategory] = useState("All");

  const categories = [
    "All",
    "Food & Drinks",
    "Music",
    "Markets",
    "Community",
  ];

  const filteredEvents = events.filter((event) => {
    const matchesSearch =
      `${event.title} ${event.location} ${event.category}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesBudget =
      budget === "Everything" ||
      (budget === "Free" && event.price === "Free") ||
      (budget === "Under $25" &&
        (event.price === "Free" || event.price === "Under $25"));

    const matchesCategory =
      category === "All" || event.category === category;

    return matchesSearch && matchesBudget && matchesCategory;
  });

  return (
    <main className="min-h-screen bg-[#faf9f6] text-[#24231f]">
      <header className="border-b border-[#e9e5dc] bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <a href="#" className="text-3xl font-black tracking-tight">
            LIZT<span className="text-[#b58b36]">.</span>
          </a>
          <span className="hidden text-sm text-gray-500 sm:block">
            Your city. Your plans. Your LIZT.
          </span>
          <button
            onClick={() =>
              document.getElementById("discover")?.scrollIntoView({
                behavior: "smooth",
              })
            }
            className="rounded-full bg-[#24231f] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#45433b]"
          >
            Explore
          </button>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 pb-14 pt-16 sm:pt-24">
        <p className="mb-5 text-xs font-bold uppercase tracking-[0.25em] text-[#987127]">
          ATLANTA, GEORGIA · YOUR CITY GUIDE
        </p>
        <h1 className="max-w-3xl text-5xl font-black leading-[1.08] tracking-tight sm:text-7xl">
          Your next thing
          <br />
          is <span className="text-[#b58b36]">out there.</span>
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-8 text-[#706e67]">
          Cute plans, local finds, hidden gems, and things to do.
          Discover what is happening around you without blowing your budget.
        </p>

        <div className="mt-9 flex max-w-2xl flex-col gap-3 sm:flex-row">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Try rooftop bars, markets, music..."
            aria-label="Search events"
            className="min-w-0 flex-1 rounded-2xl border border-[#e5e0d5] bg-white px-5 py-4 outline-none transition focus:border-[#b58b36]"
          />
          <button
            onClick={() =>
              document.getElementById("discover")?.scrollIntoView({
                behavior: "smooth",
              })
            }
            className="rounded-2xl bg-[#b58b36] px-7 py-4 font-bold text-white transition hover:bg-[#987127]"
          >
            Find my plans
          </button>
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          {["Today", "Tonight", "This weekend", "Free things to do"].map(
            (item) => (
              <button
                key={item}
                onClick={() => {
                  if (item === "Free things to do") {
                    setBudget("Free");
                  } else {
                    setBudget("Everything");
                  }
                  document.getElementById("discover")?.scrollIntoView({
                    behavior: "smooth",
                  });
                }}
                className="rounded-full border border-[#e5e0d5] bg-white px-5 py-2.5 text-sm font-medium transition hover:border-[#b58b36]"
              >
                {item}
              </button>
            )
          )}
        </div>
      </section>

      <section id="discover" className="mx-auto max-w-6xl px-6 pb-20">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[#987127]">
              YOUR LOCAL LINEUP
            </p>
            <h2 className="text-3xl font-extrabold tracking-tight">
              Find your kind of fun.
            </h2>
            <p className="mt-2 text-sm text-[#706e67]">
              Sample listings to preview the experience.
            </p>
          </div>

          <select
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            aria-label="Filter by budget"
            className="rounded-xl border border-[#e5e0d5] bg-white px-4 py-3 text-sm"
          >
            <option>Everything</option>
            <option>Free</option>
            <option>Under $25</option>
          </select>
        </div>

        <div className="mb-8 flex gap-2 overflow-x-auto pb-2">
          {categories.map((item) => (
            <button
              key={item}
              onClick={() => setCategory(item)}
              className={`whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                category === item
                  ? "bg-[#24231f] text-white"
                  : "border border-[#e5e0d5] bg-white hover:border-[#b58b36]"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filteredEvents.map((event) => (
            <article
              key={event.title}
              className="overflow-hidden rounded-3xl border border-[#ece7de] bg-white transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex h-40 items-center justify-center bg-[#f0eadc] text-6xl">
                {event.emoji}
              </div>
              <div className="p-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-[#987127]">
                    {event.category}
                  </span>
                  <span className="rounded-full bg-[#f5f1e7] px-3 py-1 text-xs font-bold">
                    {event.price}
                  </span>
                </div>
                <h3 className="text-lg font-bold leading-snug">
                  {event.title}
                </h3>
                <p className="mt-3 text-sm text-[#706e67]">
                  📍 {event.location}
                </p>
                <p className="mt-1 text-sm text-[#706e67]">
                  🕒 {event.time}
                </p>
              </div>
            </article>
          ))}
        </div>

        {filteredEvents.length === 0 && (
          <div className="rounded-3xl border border-dashed border-[#d8cfbd] py-16 text-center">
            <p className="text-2xl">No plans found just yet.</p>
            <p className="mt-2 text-sm text-[#706e67]">
              Try another search or change your filters.
            </p>
            <button
              onClick={() => {
                setSearch("");
                setBudget("Everything");
                setCategory("All");
              }}
              className="mt-5 font-semibold text-[#987127] underline"
            >
              Clear filters
            </button>
          </div>
        )}
      </section>

      <footer className="border-t border-[#e9e5dc] bg-white px-6 py-8 text-center">
        <p className="text-xl font-black">
          LIZT<span className="text-[#b58b36]">.</span>
        </p>
        <p className="mt-2 text-sm text-[#706e67]">
          Find your next thing.
        </p>
        <p className="mt-4 text-xs text-[#9b988f]">
          Early prototype · Sample listings are illustrative, not verified events.
        </p>
      </footer>
    </main>
  );
}

