import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { SettingsProvider } from "@/components/SettingsProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "MA'WA MentorBase",
  description: "Live 1-on-1 and group Arabic, Quran & Tajweed and Madrasa classes via Google Meet, in English and Malayalam medium.",
};

export const viewport: Viewport = { themeColor: "#1b3649" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body><SettingsProvider>{children}</SettingsProvider></body>
    </html>
  );
}
