import { Instagram } from "lucide-react";
import { INSTAGRAM_HANDLE, INSTAGRAM_PROFILE_URL } from "@/lib/config";
import { Logo } from "./Logo";
import { NAV_LINKS } from "./Navbar";

export function Footer() {
  return (
    <footer className="border-t-4 border-sage-dark bg-navy-deep px-4 py-12 text-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 md:flex-row md:justify-between">
        <div className="flex flex-col items-center md:items-start">
          <Logo onDark className="h-14" />
          <p className="mt-2 text-sm text-white/65">Learn with knowledge. Grow with guidance.</p>
          <a
            href={INSTAGRAM_PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Visit MA'WA MentorBase on Instagram ${INSTAGRAM_HANDLE}`}
            className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-white/75 transition-colors hover:text-white"
          >
            <Instagram className="size-4" aria-hidden="true" />
            {INSTAGRAM_HANDLE}
          </a>
        </div>
        <nav aria-label="Footer" className="mt-3 flex flex-wrap justify-center gap-x-6 md:mt-0">
          {NAV_LINKS.map((l) => <a key={l.href} href={l.href} className="py-2 text-sm text-white/75 transition-colors hover:text-white">{l.label}</a>)}
        </nav>
      </div>
      <p className="mx-auto mt-8 max-w-6xl border-t border-white/15 pt-6 text-center text-sm text-white/70">
        © {new Date().getFullYear()} MA&apos;WA MentorBase. All rights reserved.
        <a href="/privacy" className="ml-3 underline underline-offset-4 hover:text-white">Privacy Notice</a>
      </p>
    </footer>
  );
}
