import { BookOpen, Check } from "lucide-react";
import { COURSES, MEDIUMS } from "@/lib/courses";
import { SectionHeading } from "./Features";

export function Courses({ onEnroll }: { onEnroll: (course: string) => void }) {
  return (
    <section id="courses" className="border-y border-slate-200/80 bg-white px-4 pt-16 pb-8 sm:pt-24 sm:pb-12">
      <div className="mx-auto max-w-6xl">
        <SectionHeading badge="Our Programs" icon={BookOpen} title="Choose your course" text="Three core programs, each offered in English and Malayalam medium." />
        <div className="grid gap-6 lg:grid-cols-3">
          {COURSES.map(({ id, title, summary, highlights, icon: Icon }) => (
            <div key={id} data-scroll-reveal className="h-full">
              <article className="group flex h-full flex-col rounded-2xl border border-sage-dark/70 bg-gradient-to-br from-sage/30 via-white to-gold/25 px-7 pt-7 pb-10 shadow-sm transition duration-500 hover:-translate-y-1 hover:scale-[1.02] hover:border-sage-dark hover:shadow-xl hover:shadow-navy/10">
                <div className="flex items-center justify-between gap-3">
                  <span className="grid size-12 place-items-center rounded-xl bg-navy text-white transition duration-300 group-hover:bg-sage-dark"><Icon /></span>
                  <span className="rounded-full bg-sage/15 px-3 py-1.5 text-xs font-bold text-sage-dark">{MEDIUMS.join(" | ")}</span>
                </div>
                <h3 className="mt-5 text-xl font-extrabold tracking-tight">{title}</h3>
                <p className="mt-2 leading-relaxed text-slate-600">{summary}</p>
                <ul className="mb-6 mt-4 space-y-2">
                  {highlights.map((h) => <li key={h} className="flex gap-2"><Check className="mt-0.5 size-5 shrink-0 text-gold" />{h}</li>)}
                </ul>
                <button type="button" onClick={() => onEnroll(title)} aria-label={`Join Course: ${title}`} className="mt-auto min-h-12 w-full rounded-xl bg-navy px-4 py-3 font-bold text-white transition duration-200 hover:bg-navy-deep focus-visible:outline-offset-4">Join Course</button>
              </article>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
