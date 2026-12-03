import { BadgeCheck, Clock, Languages, UserRound, Video, type LucideIcon } from "lucide-react";

const FEATURES = [
  { icon: Languages, title: "Dual Medium Instruction", text: "Classes are available in both English and Malayalam, so every student can learn in a comfortable language." },
  { icon: Video, title: "Live Interactive Classes", text: "Classes are conducted live on Google Meet, with real-time interaction with your mentor." },
  { icon: Clock, title: "Flexible Class Timings", text: "Choose a convenient class time between 6:00 AM and 10:00 PM." },
  { icon: UserRound, title: "Personal 1-on-1 Classes", text: "Learn one-on-one with a mentor and get individual attention throughout your class." },
];

export function SectionHeading({ badge, icon: Icon, title, text, className = "mb-12" }: { badge: string; icon: LucideIcon; title: string; text: string; className?: string }) {
  return (
    <div data-scroll-reveal className={`mx-auto ${className} max-w-2xl text-center`}>
      <p className="inline-flex items-center gap-1.5 rounded-full border border-sage/20 bg-white px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-sage-dark"><Icon className="size-3.5 text-gold" /> {badge}</p>
      <h2 className="mt-4 text-balance text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h2>
      <p className="mx-auto mt-4 max-w-xl leading-relaxed text-slate-600">{text}</p>
    </div>
  );
}

export function Features() {
  return (
    <section id="about" className="px-4 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeading badge="Why Choose Us" icon={BadgeCheck} title="Learning that fits your life" text="MA'WA MentorBase is an online Madrasa and Islamic education platform." className="mb-4" />
        <p data-scroll-reveal className="mx-auto mb-10 max-w-2xl text-center font-semibold text-sage-dark sm:text-lg">Weekly model exams and student-friendly classes</p>
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <li key={title} data-scroll-reveal className="h-full">
              <article className="group h-full rounded-2xl border border-sage-dark/70 bg-white p-7 shadow-sm transition duration-500 hover:-translate-y-1 hover:scale-[1.02] hover:border-sage-dark hover:shadow-xl hover:shadow-navy/10">
                <span className="grid size-12 place-items-center rounded-xl bg-sage/10 text-sage-dark transition duration-500 group-hover:bg-sage group-hover:text-white"><Icon /></span>
                <h3 className="mt-5 text-lg font-bold tracking-tight">{title}</h3>
                <p className="mt-2 leading-relaxed text-slate-600">{text}</p>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
