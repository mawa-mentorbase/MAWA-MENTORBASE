"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, BookOpen, ChevronLeft, ChevronRight, Languages, Pause, Play, Video } from "lucide-react";
import { HERO_SLIDES } from "@/lib/hero-slides";
import { useSettings } from "./SettingsProvider";
const INTERVAL_MS = 6000;

export function HeroCarousel() {
  const { settings } = useSettings();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [holding, setHolding] = useState(false);
  const touchX = useRef<number | null>(null);
  const slides = HERO_SLIDES.map((slide, slideIndex) => ({
    ...slide,
    image: settings.heroImages[slideIndex] ?? slide.image,
  }));
  const go = (step: number) => setIndex((i) => (i + step + HERO_SLIDES.length) % HERO_SLIDES.length);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPaused(true);
  }, []);

  // Depending on `index` restarts the timer after any manual navigation.
  useEffect(() => {
    if (paused || holding) return;
    const timer = window.setTimeout(() => setIndex((i) => (i + 1) % HERO_SLIDES.length), INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [index, paused, holding]);

  const control = "grid size-11 place-items-center rounded-full border border-white/40 bg-navy-deep/40 text-white hover:bg-white/20";

  return (
    <section
      id="home" aria-roledescription="carousel" aria-label="Highlights"
      className="relative isolate overflow-hidden bg-navy text-white"
      onPointerEnter={(e) => e.pointerType === "mouse" && setHolding(true)}
      onPointerLeave={() => setHolding(false)}
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const delta = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(delta) > 50) go(delta < 0 ? 1 : -1);
        touchX.current = null;
      }}
    >
      {slides.map((s, i) => (
        <div key={s.id} aria-hidden className={`absolute inset-0 transition-opacity duration-1000 ${i === index ? "opacity-100" : "opacity-0"}`}>
          <img src={s.image} alt="" className={`hero-slide-image size-full object-cover object-center sm:object-right ${i === index ? "hero-image-active" : ""}`} />
        </div>
      ))}
      <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-navy-deep/95 via-navy/85 to-navy/65 sm:to-navy/30" />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-navy-deep/35 via-transparent to-navy-deep/15" />

      <div className="relative mx-auto flex min-h-[36rem] max-w-6xl flex-col justify-center px-4 py-10 sm:min-h-[39rem] sm:py-14">
        {/* Slides share one grid cell, so the height never jumps between them. */}
        <div className="grid max-w-2xl">
          {slides.map((s, i) => {
            const Heading = i === 0 ? "h1" : "h2";
            return (
              <div key={s.title} inert={i !== index} className={`col-start-1 row-start-1 transition-opacity duration-700 ${i === index ? "hero-copy-enter opacity-100" : "opacity-0"}`}>
                <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold tracking-wide text-white/90 backdrop-blur-sm sm:text-sm">
                  <BookOpen className="size-4 shrink-0 translate-y-px text-gold" /> Live online Islamic learning
                </p>
                <Heading className="max-w-xl text-pretty text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-6xl">{s.title}</Heading>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">{s.text}</p>
              </div>
            );
          })}
        </div>
        <ul className="mt-7 grid w-full max-w-2xl grid-cols-1 gap-3 text-sm font-medium sm:grid-cols-2">
          <li className="flex min-h-16 items-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-white/10 text-white"><Video className="size-4" /></span>
            <span className="leading-snug">Live 1-on-1 &amp; Group Classes via Google Meet</span>
          </li>
          <li className="flex min-h-16 items-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-white/10 text-white"><Languages className="size-4" /></span>
            <span className="leading-snug">English Medium &amp; Malayalam Medium</span>
          </li>
        </ul>
        <a href="#courses" className="group mt-7 inline-flex min-h-12 items-center justify-center gap-2 self-stretch rounded-xl bg-sage px-6 py-3.5 font-bold text-white shadow-lg shadow-black/15 transition hover:-translate-y-0.5 hover:bg-sage-dark sm:self-start">
          Explore Courses <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" />
        </a>

        <div className="mt-8 flex items-center justify-between gap-2">
          <div className="flex">
            {slides.map((s, i) => (
              <button key={s.title} type="button" onClick={() => setIndex(i)} aria-label={`Show slide ${i + 1}`} aria-current={i === index} className="grid h-11 w-9 place-items-center">
                <span className={`h-2.5 rounded-full transition-all ${i === index ? "w-7 bg-gold" : "w-2.5 bg-white/60"}`} />
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => setPaused(!paused)} aria-label={paused ? "Play slideshow" : "Pause slideshow"} className={control}>{paused ? <Play className="size-4" /> : <Pause className="size-4" />}</button>
            <button type="button" onClick={() => go(-1)} aria-label="Previous slide" className={control}><ChevronLeft /></button>
            <button type="button" onClick={() => go(1)} aria-label="Next slide" className={control}><ChevronRight /></button>
          </div>
        </div>
      </div>
    </section>
  );
}
