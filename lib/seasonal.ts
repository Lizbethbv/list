import type { CalendarTheme } from "@/lib/calendar-themes";

/**
 * Temporary Christmas decorations. Set one to false to turn it off, and set
 * calendarTheme to "everyday" for the regular calendar colors.
 *
 * To remove them for good, delete:
 * - this file (first move calendarTheme into lib/calendar-themes.ts)
 * - components/santa-hat.tsx and public/seasonal/
 * - components/snowfall.tsx and components/snowfall.css
 * - components/holiday-banner.tsx
 * - the SEASONAL, SantaHat, and Snowfall lines in app/layout.tsx
 * - the SEASONAL and HolidayBanner lines in app/page.tsx
 */
export const SEASONAL = {
  santaHat: true,
  snow: true,
  holidayBanner: true,
  calendarTheme: "holiday" as CalendarTheme,
};
