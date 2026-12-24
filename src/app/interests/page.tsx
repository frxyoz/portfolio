import type { Metadata } from "next";
import InterestsPage from "@/components/InterestsPage";

const summary = {
  title: "Interests · Olric Zeng",
  description: "Soccer, games, music, and food. A few of Olric’s interests.",
};

export const metadata: Metadata = {
  alternates: { canonical: "/interests" },
  ...summary,
  twitter: { ...summary, card: "summary_large_image" },
  openGraph: { ...summary, url: "/interests", siteName: "Olric Zeng", type: "website" },
};

export default function Interests() {
  return <InterestsPage />;
}
