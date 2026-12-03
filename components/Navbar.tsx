"use client";

import { useState } from "react";
import { Menu, UserPlus, X } from "lucide-react";
import { Logo } from "./Logo";

export const NAV_LINKS = [
  { href: "/#home", label: "Home" },
  { href: "/#courses", label: "Courses" },
  { href: "/fees", label: "Fees Structure" },
  { href: "/#about", label: "About" },
  { href: "/model-exam", label: "Model Exam" },
  { href: "/#reviews", label: "Reviews" },
  { href: "/#contact", label: "Contact" },
];

export function Navbar({ showHiring, onHiring }: { showHiring: boolean; onHiring: () => void }) {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-sage/20 bg-gradient-to-r from-sage/10 via-white/95 to-sage/15 shadow-sm shadow-navy/5 backdrop-blur-xl" onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <nav aria-label="Main" className="mx-auto flex h-18 max-w-6xl items-center justify-between gap-2 px-4">
        <a href="/#home" className="shrink-0"><Logo className="h-9 min-[360px]:h-11 sm:h-13" /></a>
        <div className="ml-auto hidden items-center gap-7 lg:mr-3 lg:flex">
          {NAV_LINKS.map((l) => <a key={l.href} href={l.href} className="py-2 text-sm font-semibold text-navy/80 transition-colors hover:text-sage-dark">{l.label}</a>)}
        </div>
        <div className="flex items-center gap-1">
          {showHiring && (
            <button type="button" onClick={() => { setOpen(false); onHiring(); }} className="flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-full bg-sage px-3 text-xs font-bold text-navy-deep ring-2 ring-gold/60 hover:brightness-110 sm:px-4 sm:text-sm">
              <UserPlus className="hidden size-4 sm:block" />
              <span className="sm:hidden">Hiring Teachers</span>
              <span className="hidden sm:inline">We&apos;re Hiring Teachers</span>
            </button>
          )}
          <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Close menu" : "Open menu"} className="grid size-11 place-items-center rounded-lg lg:hidden">
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </nav>
      {open && (
        <div id="mobile-menu" className="border-t border-slate-200 bg-white px-4 py-2 lg:hidden">
          {NAV_LINKS.map((l) => <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="block rounded-lg px-2 py-3 font-semibold hover:bg-mist">{l.label}</a>)}
        </div>
      )}
    </header>
  );
}
