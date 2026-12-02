import type { Metadata } from "next";
import { Bodoni_Moda, DM_Sans } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { LocationSelector } from "@/components/location-selector";
import { FooterLinks, MobileNav, NavLinks } from "@/components/nav-links";
import { ArchLine, SteppedDivider } from "@/components/ornaments";
import { SantaHat } from "@/components/santa-hat";
import { Snowfall } from "@/components/snowfall";
import { cityFullName, CURRENT_CITY } from "@/lib/cities";
import { SEASONAL } from "@/lib/seasonal";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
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
  description: `Discover events, deals, and things to do in ${CURRENT_CITY.name} without blowing your budget.`,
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
      className={`${dmSans.variable} ${bodoni.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <header className="sticky top-0 z-40 border-b border-sand bg-ivory/95 backdrop-blur-md">
          <div className="mx-auto flex h-14 w-full max-w-7xl items-center justify-between gap-6 px-5 sm:px-8 md:h-16">
            <Link href="/" aria-label="LIZT home" className="relative">
              <Wordmark className="text-2xl" />
              {SEASONAL.santaHat && <SantaHat />}
            </Link>
            <div className="flex items-center gap-7 lg:gap-9">
              <NavLinks />
              <LocationSelector />
            </div>
          </div>
        </header>

        <div className="flex-1">{children}</div>

        <footer className="plaster mt-24 bg-cream px-5 pb-28 text-center md:pb-14">
          <SteppedDivider className="mx-auto -translate-y-1/2 bg-ivory" />
          <div className="relative mx-auto mt-6 flex h-44 w-52 flex-col items-center justify-end pb-5">
            <ArchLine className="absolute inset-0 h-full w-full" />
            <Wordmark className="text-2xl" />
            <p className="mt-2 text-xs text-muted">
              {cityFullName(CURRENT_CITY)}
            </p>
          </div>
          <p className="mt-7 font-display text-lg italic text-charcoal">
            Your city. Your plans. Your LIZT.
          </p>
          <FooterLinks />
        </footer>

        <MobileNav />

        {SEASONAL.snow && <Snowfall />}
      </body>
    </html>
  );
}
