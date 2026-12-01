"use client";

import { useState } from "react";
import Image, { type ImageLoader } from "next/image";
import { ArchLine } from "@/components/ornaments";

// Unsplash resizes its own images, so ask it for the size each screen needs.
const unsplashLoader: ImageLoader = ({ src, width, quality }) => {
  const url = new URL(src);
  url.searchParams.set("w", String(width));
  url.searchParams.set("q", String(quality ?? 80));
  return url.toString();
};

function isUnsplash(src: string) {
  return src.startsWith("https://images.unsplash.com/");
}

/**
 * Fills its (relative, sized) parent with a listing's photo. When there is
 * no photo, or it fails to load, shows a quiet typographic cover instead.
 */
export function ListingImage({
  src,
  title,
  category,
  sizes,
  eager = false,
  className = "",
}: {
  src: string | null;
  title: string;
  category: string | null;
  sizes: string;
  eager?: boolean;
  className?: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!src || failedSrc === src) {
    return (
      <div className="plaster absolute inset-0 flex items-center justify-center bg-cream p-5 text-center">
        <ArchLine className="absolute bottom-0 left-1/2 aspect-[4/5] h-[86%] max-w-[78%] -translate-x-1/2" />
        <span className="relative font-display text-xl italic leading-tight text-gold-deep">
          {category || "LIZT"}
        </span>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={title}
      fill
      sizes={sizes}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : "auto"}
      {...(isUnsplash(src) ? { loader: unsplashLoader } : { unoptimized: true })}
      onError={() => setFailedSrc(src)}
      className={`object-cover ${className}`}
    />
  );
}
