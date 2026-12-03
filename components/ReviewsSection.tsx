"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Star } from "lucide-react";
import { isReviewResponse, type ReviewResponse } from "@/lib/reviews";
import { inputClass } from "./Field";
import { SectionHeading } from "./Features";

const primary = "rounded-xl bg-navy px-5 py-3 font-bold text-white transition hover:bg-navy-deep disabled:cursor-not-allowed disabled:opacity-50";

function starsFor(rating: number, size = "size-5") {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating.toFixed(1)} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, index) => (
        <Star key={index} aria-hidden="true" className={`${size} ${index < Math.round(rating) ? "fill-gold text-gold" : "text-slate-300"}`} />
      ))}
    </span>
  );
}

async function responseError(response: Response, fallback: string) {
  const body: unknown = await response.json().catch(() => null);
  if (body && typeof body === "object" && "error" in body && typeof body.error === "string") return body.error;
  return fallback;
}

export function ReviewsSection() {
  const [data, setData] = useState<ReviewResponse | null>(null);
  const [loadError, setLoadError] = useState("");
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [displayName, setDisplayName] = useState("");
  const [comment, setComment] = useState("");
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [status, setStatus] = useState("");

  const loadReviews = async () => {
    const response = await fetch("/api/reviews", { cache: "no-store" });
    if (!response.ok) throw new Error(await responseError(response, "Could not load student reviews."));
    const body: unknown = await response.json();
    if (!isReviewResponse(body)) throw new Error("The reviews service returned an invalid response.");
    setData(body);
    setLoadError("");
  };

  useEffect(() => {
    let active = true;
    fetch("/api/reviews", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error(await responseError(response, "Could not load student reviews."));
        const body: unknown = await response.json();
        if (!isReviewResponse(body)) throw new Error("The reviews service returned an invalid response.");
        if (active) setData(body);
      })
      .catch((error: unknown) => {
        if (active) setLoadError(error instanceof Error ? error.message : "Could not load student reviews.");
      });
    return () => { active = false; };
  }, []);

  const submitReview = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError("");
    setStatus("");
    if (rating < 1 || rating > 5) {
      setSubmitError("Please select a star rating.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, displayName, comment, consent }),
      });
      if (!response.ok) {
        setSubmitError(await responseError(response, "Could not publish your review. Please try again."));
        return;
      }

      setRating(0);
      setDisplayName("");
      setComment("");
      setConsent(false);
      setStatus("Thank you! Your review is now published.");
      try {
        await loadReviews();
      } catch (error) {
        setLoadError(error instanceof Error ? error.message : "Could not refresh student reviews.");
      }
    } catch {
      setSubmitError("Could not reach the reviews service. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="reviews" className="px-4 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          badge="Student Reviews"
          icon={Star}
          title="Share your learning experience"
          text="Read what students have shared and tell others about your experience with MA'WA MentorBase."
          className="mb-8"
        />

        <div className="grid min-w-0 gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
          <div className="min-w-0">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-sage/30 bg-white p-4 shadow-sm sm:p-5">
              <div className="flex min-w-0 items-center gap-4">
                <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-navy text-2xl font-extrabold text-white">
                  {data?.summary.count ? data.summary.average.toFixed(1) : "—"}
                </span>
                <div>
                  <p className="mb-1 text-xs font-bold uppercase tracking-wider text-slate-500">Overall rating</p>
                  {starsFor(data?.summary.average ?? 0)}
                  <p className="mt-1 text-sm text-slate-600">
                    {data ? `${data.summary.count} ${data.summary.count === 1 ? "review" : "reviews"}` : "Loading reviews"}
                  </p>
                </div>
              </div>
              <a href="#write-review" className="hidden min-h-11 shrink-0 items-center justify-center rounded-xl border border-sage/40 px-4 py-2 text-sm font-bold text-navy transition hover:border-sage hover:bg-sage/10 sm:inline-flex">
                Write a review
              </a>
            </div>

            {loadError && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">{loadError}</p>}
            {!loadError && data?.reviews.length === 0 && (
              <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-slate-600">No reviews yet. Be the first to share your experience.</p>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              {data?.reviews.map((review) => (
                <article key={review.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between gap-3">
                    {starsFor(review.rating, "size-4")}
                    <time className="text-xs text-slate-500" dateTime={review.createdAt}>
                      {new Date(review.createdAt).toLocaleDateString()}
                    </time>
                  </div>
                  <p className="mt-3 whitespace-pre-wrap break-words leading-relaxed text-slate-700">{review.comment}</p>
                  <div className="mt-4 flex items-center gap-1">
                    <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-sage/15 font-extrabold text-sage-dark">
                      {Array.from(review.displayName.trim())[0]?.toUpperCase() || "?"}
                    </span>
                    <p className="font-bold text-navy">{review.displayName}</p>
                  </div>
                </article>
              ))}
            </div>
            {data && data.summary.count > data.reviews.length && (
              <p className="mt-3 text-center text-sm text-slate-500">Showing the latest {data.reviews.length} reviews.</p>
            )}
          </div>

          <form id="write-review" onSubmit={submitReview} className="h-fit min-w-0 rounded-2xl border border-sage-dark/50 bg-white p-6 shadow-sm">
            <h3 className="text-xl font-extrabold">Leave a review</h3>
            <p className="mt-1 text-sm text-slate-600">Your review will be published immediately.</p>

            <fieldset className="mt-5">
              <legend className="mb-2 text-sm font-semibold">Your rating <span aria-hidden className="text-red-700">*</span></legend>
              <div className="flex gap-1" role="group" aria-label="Choose a rating from 1 to 5 stars" onMouseLeave={() => setHoverRating(0)}>
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-label={`${value} ${value === 1 ? "star" : "stars"}`}
                    aria-pressed={rating === value}
                    onMouseEnter={() => setHoverRating(value)}
                    onFocus={() => setHoverRating(value)}
                    onBlur={() => setHoverRating(0)}
                    onClick={() => { setRating(value); setSubmitError(""); }}
                    className="grid size-10 place-items-center rounded-lg hover:bg-gold/10 focus-visible:outline-offset-2"
                  >
                    <Star className={`size-7 ${(hoverRating || rating) >= value ? "fill-gold text-gold" : "text-slate-300"}`} />
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="mt-4">
              <label htmlFor="reviewer-name" className="mb-1 block text-sm font-semibold">Display name <span className="font-normal text-slate-500">(optional)</span></label>
              <input id="reviewer-name" value={displayName} onChange={(event) => setDisplayName(event.target.value)} maxLength={50} placeholder="Leave blank to post as Anonymous" className={inputClass} />
            </div>

            <div className="mt-4">
              <label htmlFor="review-comment" className="mb-1 block text-sm font-semibold">Your review <span aria-hidden className="text-red-700">*</span></label>
              <textarea id="review-comment" required minLength={10} maxLength={1000} rows={5} value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Share your experience (10–1,000 characters)" className={inputClass} />
            </div>

            <label className="mt-4 flex items-start gap-2 text-sm leading-relaxed text-slate-600">
              <input type="checkbox" required checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-0.5 size-4 shrink-0 accent-sage-dark" />
              I agree that my review and optional display name will be shown publicly.
            </label>
            <p className="mt-2 text-xs text-slate-500">Please don&apos;t include private or sensitive information. See our <a href="/privacy" className="font-semibold underline">Privacy Notice</a>.</p>

            {submitError && <p role="alert" className="mt-4 text-sm text-red-700">{submitError}</p>}
            {status && <p role="status" className="mt-4 text-sm font-semibold text-sage-dark">{status}</p>}
            <button type="submit" disabled={submitting} className={`${primary} mt-5 w-full`}>
              {submitting ? "Publishing…" : "Publish review"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
