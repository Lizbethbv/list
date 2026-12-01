
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Listing = {
  id: string;
  title: string;
  city: string;
  category: string;
  status: string;
  image_url: string | null;
};

export default function TestDatabasePage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadListings() {
      const { data, error } = await supabase
        .from("listings")
        .select("id, title, city, category, status, image_url");

      if (error) {
        setError(error.message);
        return;
      }

      setListings(data ?? []);
    }

    loadListings();
  }, []);

  return (
    <main className="min-h-screen bg-[#f8f5ef] p-8 text-[#171717]">
      <h1 className="mb-4 text-3xl font-bold">LIZT Database Test</h1>

      {error && (
        <p className="rounded-lg bg-red-100 p-4">
          Database error: {error}
        </p>
      )}

      {!error && listings.length === 0 && (
        <p>No listings returned yet. Check the table and permissions.</p>
      )}

      <div className="mt-6 space-y-3">
        {listings.map((listing) => (
          <article key={listing.id} className="rounded-xl bg-white p-4 shadow-sm">
            <h2 className="text-xl font-semibold">{listing.title}</h2>
            <p>{listing.category} · {listing.city}</p>
            <p>Status: {listing.status}</p>
          </article>
        ))}
      </div>
    </main>
  );
}
