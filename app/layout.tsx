import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { NavLinks } from "@/components/nav-links";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "LIZT · Your city. Your plans.",
    template: "%s · LIZT",
  },
  description:
    "Discover events, deals, and things to do in Atlanta without blowing your budget.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#faf7f0] text-[#24231f]">
        <header className="sticky top-0 z-40 border-b border-[#e8e1d5] bg-[#faf7f0]/95 backdrop-blur-md">
          <nav className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-6 py-4 sm:px-8">
            <Link href="/" className="group flex flex-col">
              <span className="text-2xl font-bold tracking-[0.18em] transition-colors group-hover:text-[#D4AF37]">
                LIZT<span className="text-[#D4AF37]">.</span>
              </span>
              <span className="mt-0.5 hidden text-[9px] font-medium uppercase tracking-[0.2em] text-[#80652f] sm:block">
                Your city. Your plans. Your LIZT.
              </span>
            </Link>

            <NavLinks />
          </nav>
        </header>

        {children}
      </body>
    </html>
  );
}
