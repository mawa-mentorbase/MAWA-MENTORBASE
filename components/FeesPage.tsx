"use client";

import { useState } from "react";
import { BadgeIndianRupee, Clock, UserRound } from "lucide-react";
import { COURSES } from "@/lib/courses";
import { activeNumber } from "@/lib/settings-store";
import { whatsappUrl } from "@/lib/whatsapp";
import { useSettings } from "./SettingsProvider";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";
import { TeacherModal } from "./TeacherModal";

export function FeesPage() {
  const { settings, ready } = useSettings();
  const [teacherOpen, setTeacherOpen] = useState(false);

  return (
    <>
      <Navbar showHiring={ready && settings.hiringOpen} onHiring={() => setTeacherOpen(true)} />
      <main className="min-h-[65vh] px-4 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="inline-flex items-center gap-2 rounded-full border border-sage/20 bg-white px-4 py-2 text-sm font-bold text-sage-dark">
              <BadgeIndianRupee className="size-4 text-gold" /> Fees Structure
            </p>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">Course fees</h1>
            <p className="mt-4 leading-relaxed text-slate-600">One-on-one online classes with flexible timings from 6:00 AM to 10:00 PM.</p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {COURSES.map(({ id, title, icon: Icon }) => {
              const fee = settings.courseFees[id];
              return (
                <article key={id} className="flex flex-col rounded-2xl border border-sage-dark/50 bg-white p-7 shadow-sm">
                  <span className="grid size-12 place-items-center rounded-xl bg-navy text-white"><Icon /></span>
                  <h2 className="mt-5 text-xl font-extrabold">{title}</h2>
                  <p className="mt-5 text-3xl font-extrabold text-sage-dark">₹{fee.price.toLocaleString("en-IN")}</p>
                  <div className="mt-6 space-y-3 border-t border-slate-200 pt-5 text-sm font-medium text-slate-700">
                    <p className="flex items-center gap-2"><Clock className="size-4 text-gold" /> {fee.durationMinutes} minutes</p>
                    <p className="flex items-center gap-2"><UserRound className="size-4 text-gold" /> One-on-one class</p>
                  </div>
                  <a
                    href={whatsappUrl(activeNumber(settings), `Assalamu Alaikum, I would like to know more about the ${title} course.`)}
                    className="mt-7 inline-flex min-h-12 items-center justify-center rounded-xl bg-navy px-4 py-3 font-bold text-white transition hover:bg-navy-deep"
                  >
                    Ask about this course
                  </a>
                </article>
              );
            })}
          </div>
        </div>
      </main>
      <Footer />
      {ready && settings.hiringOpen && teacherOpen && <TeacherModal onClose={() => setTeacherOpen(false)} />}
    </>
  );
}
