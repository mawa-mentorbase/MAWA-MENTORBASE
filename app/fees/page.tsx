import type { Metadata } from "next";
import { FeesPage } from "@/components/FeesPage";

export const metadata: Metadata = {
  title: "Fees | MA'WA MentorBase",
  description: "View course fees and class durations for MA'WA MentorBase.",
};

export default function Page() {
  return <FeesPage />;
}
