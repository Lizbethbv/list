import type { Metadata } from "next";
import { Bodoni_Moda, Geist } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { MobileNav, NavLinks } from "@/components/nav-links";
import { SantaHat } from "@/components/santa-hat";
import { Snowfall } from "@/components/snowfall";
import { SEASONAL } from "@/lib/seasonal";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const bodoni = Bodoni_Moda({
  variable: "--font-bodoni",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: {
    default: "LIZT · Your city. Your plans.",
    template: "%s · LIZT",
  },
  description:
    "Discover events, deals, and things to do in Atlanta without blowing your budget.",
};

function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span
      className={`font-display font-semibold tracking-[0.16em] ${className}`}
    >
      LIZT<span className="text-metallic">.</span>
    </span>
  );
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${bodoni.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <header className="sticky top-0 z-40 border-b border-sand bg-ivory/95 backdrop-blur-md">
          <div className="mx-auto flex h-14 w-full max-w-7xl items-center justify-between gap-6 px-5 sm:px-8 md:h-16">
            <Link href="/" aria-label="LIZT home" className="relative">
              <Wordmark className="text-2xl" />
              {SEASONAL.santaHat && <SantaHat />}
            </Link>
            <NavLinks />
            <span className="text-xs text-muted md:hidden">Atlanta</span>
          </div>
        </header>

        <div className="flex-1">{children}</div>

        <footer className="mt-20 border-t border-sand px-5 pb-28 pt-12 text-center md:pb-12">
          <Wordmark className="text-xl" />
          <p className="mt-3 font-display text-base italic text-muted">
            Your city. Your plans. Your LIZT.
          </p>
        </footer>

        <MobileNav />

        {SEASONAL.snow && <Snowfall />}
      </body>
    </html>
  );
}
