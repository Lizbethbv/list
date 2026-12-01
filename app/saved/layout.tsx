import type { Metadata } from "next";

export const metadata: Metadata = { title: "Saved" };

export default function SavedLayout({ children }: LayoutProps<"/saved">) {
  return children;
}
