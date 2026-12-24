import type { Metadata } from "next";
import InterestsPage from "@/components/InterestsPage";

export const metadata: Metadata = {
  alternates: { canonical: "/interests" },
  title: "Interests · Olric Zeng",
  description: "Soccer, games, music, and food. A few of Olric’s interests.",
};

export default function Interests() {
  return <InterestsPage />;
}
