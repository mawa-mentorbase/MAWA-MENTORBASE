import type { Metadata } from "next";
import { PrivacyPage as PrivacyNotice } from "@/components/PrivacyPage";

export const metadata: Metadata = {
  title: "Privacy Notice | MA'WA MentorBase",
  description: "How MA'WA MentorBase handles website and course inquiry information.",
};

export default function PrivacyPageRoute() {
  return <PrivacyNotice />;
}
