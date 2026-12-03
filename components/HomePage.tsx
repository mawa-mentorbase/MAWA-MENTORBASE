"use client";

import { useEffect, useState } from "react";
import { Instagram, MessageCircle } from "lucide-react";
import { INSTAGRAM_HANDLE, INSTAGRAM_PROFILE_URL } from "@/lib/config";
import { activeNumber } from "@/lib/settings-store";
import { whatsappUrl } from "@/lib/whatsapp";
import { Courses } from "./Courses";
import { EnrollModal } from "./EnrollModal";
import { Features, SectionHeading } from "./Features";
import { Footer } from "./Footer";
import { HeroCarousel } from "./HeroCarousel";
import { Navbar } from "./Navbar";
import { ReviewsSection } from "./ReviewsSection";
import { useSettings } from "./SettingsProvider";
import { TeacherModal } from "./TeacherModal";

export function HomePage() {
  const { settings, ready } = useSettings();
  const [course, setCourse] = useState<string | null>(null);
  const [teacherOpen, setTeacherOpen] = useState(false);
  const showHiring = ready && settings.hiringOpen;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;

    const elements = document.querySelectorAll<HTMLElement>("[data-scroll-reveal]");
    if (!elements.length) return;

    document.documentElement.classList.add("has-scroll-reveal");
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

    elements.forEach((element) => observer.observe(element));

    return () => {
      observer.disconnect();
      document.documentElement.classList.remove("has-scroll-reveal");
      elements.forEach((element) => element.classList.remove("is-visible"));
    };
  }, []);

  return (
    <>
      <Navbar showHiring={showHiring} onHiring={() => setTeacherOpen(true)} />
      <main>
        <HeroCarousel />
        <Features />
        <Courses onEnroll={setCourse} />
        <ReviewsSection />

        <section id="contact" className="border-y border-slate-200/80 bg-white px-4 py-16 sm:py-20">
          <div className="mx-auto max-w-4xl">
            <SectionHeading badge="Contact" icon={MessageCircle} title="Connect with MA'WA MentorBase" text="Ask us a question on WhatsApp or follow our Instagram page to stay connected with course updates and the learning community." className="mb-8" />
            <div className="grid gap-5 sm:grid-cols-2">
              <article data-scroll-reveal className="rounded-2xl border border-sage-dark/50 bg-mist p-6 text-center">
                <span className="mx-auto grid size-12 place-items-center rounded-xl bg-navy text-white"><MessageCircle className="size-5" /></span>
                <h3 className="mt-4 text-lg font-bold">Have a question?</h3>
                <p className="mt-2 min-h-12 text-sm leading-relaxed text-slate-600">Message us to ask about courses, timings, or admission.</p>
                <a href={whatsappUrl(activeNumber(settings), "Assalamu Alaikum, I would like to know more about MA'WA MentorBase courses.")} className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl bg-navy px-5 py-3 font-bold text-white transition hover:bg-navy-deep">
                  <MessageCircle className="size-4" /> Chat on WhatsApp
                </a>
              </article>
              <article data-scroll-reveal className="rounded-2xl border border-sage-dark/50 bg-mist p-6 text-center">
                <span className="mx-auto grid size-12 place-items-center rounded-xl bg-gradient-to-br from-purple-600 via-pink-600 to-amber-500 text-white"><Instagram className="size-5" /></span>
                <h3 className="mt-4 text-lg font-bold">Follow us on Instagram</h3>
                <p className="mt-2 min-h-12 text-sm leading-relaxed text-slate-600">Visit our page for MA'WA MentorBase updates and to stay connected with our learning community.</p>
                <a href={INSTAGRAM_PROFILE_URL} target="_blank" rel="noopener noreferrer" aria-label={`Visit MA'WA MentorBase on Instagram ${INSTAGRAM_HANDLE}`} className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl bg-navy px-5 py-3 font-bold text-white transition hover:bg-navy-deep">
                  <Instagram className="size-4" /> Visit {INSTAGRAM_HANDLE}
                </a>
              </article>
            </div>
          </div>
        </section>
      </main>
      <Footer />

      {course && <EnrollModal course={course} onClose={() => setCourse(null)} />}
      {showHiring && teacherOpen && <TeacherModal onClose={() => setTeacherOpen(false)} />}
    </>
  );
}
