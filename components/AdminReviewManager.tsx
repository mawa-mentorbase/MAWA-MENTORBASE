"use client";

import { useCallback, useEffect, useState } from "react";
import { Star, Trash2 } from "lucide-react";
import { isReviewResponse, type ReviewResponse } from "@/lib/reviews";

const card = "rounded-2xl border border-slate-200 bg-white p-5";

async function responseError(response: Response, fallback: string) {
  const body: unknown = await response.json().catch(() => null);
  if (body && typeof body === "object" && "error" in body && typeof body.error === "string") return body.error;
  return fallback;
}

export function AdminReviewManager() {
  const [data, setData] = useState<ReviewResponse | null>(null);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState("");

  const refresh = useCallback(async () => {
    const response = await fetch("/api/reviews", { cache: "no-store" });
    if (!response.ok) throw new Error(await responseError(response, "Could not load reviews."));
    const body: unknown = await response.json();
    if (!isReviewResponse(body)) throw new Error("The reviews service returned an invalid response.");
    setData(body);
    setError("");
  }, []);

  useEffect(() => {
    refresh()
      .catch((loadError: unknown) => setError(loadError instanceof Error ? loadError.message : "Could not load reviews."))
      .finally(() => setLoading(false));
  }, [refresh]);

  const removeReview = async (id: string) => {
    if (!window.confirm("Remove this published review? This cannot be undone.")) return;
    setDeletingId(id);
    setStatus("");
    try {
      const response = await fetch(`/api/admin/reviews/${encodeURIComponent(id)}`, { method: "DELETE" });
      if (!response.ok) {
        setStatus(await responseError(response, "Could not remove review."));
        return;
      }
      await refresh();
      setStatus("Review removed.");
    } catch (deleteError) {
      setStatus(deleteError instanceof Error ? deleteError.message : "Could not remove review.");
    } finally {
      setDeletingId("");
    }
  };

  return (
    <section className={`${card} space-y-4`}>
      <div>
        <h2 className="text-lg font-extrabold">Student Reviews</h2>
        <p className="mt-1 text-sm text-slate-600">Reviews publish immediately. You can remove inappropriate or unwanted reviews here.</p>
      </div>
      {loading && <p className="text-sm text-slate-600">Loading reviews…</p>}
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {!loading && !error && data?.reviews.length === 0 && <p className="text-sm text-slate-600">No reviews have been submitted yet.</p>}
      <div className="space-y-3">
        {data?.reviews.map((review) => (
          <article key={review.id} className="rounded-xl border border-slate-200 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-bold">{review.displayName}</span>
                <span className="inline-flex items-center gap-1 text-sm font-semibold text-slate-600"><Star className="size-4 fill-gold text-gold" /> {review.rating}/5</span>
              </div>
              <time className="text-xs text-slate-500" dateTime={review.createdAt}>{new Date(review.createdAt).toLocaleString()}</time>
            </div>
            <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700">{review.comment}</p>
            <div className="mt-3 flex justify-end">
              <button
                type="button"
                disabled={deletingId === review.id}
                onClick={() => removeReview(review.id)}
                className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-bold text-red-700 hover:bg-red-50 disabled:opacity-50"
              >
                <Trash2 className="size-4" /> {deletingId === review.id ? "Removing…" : "Remove review"}
              </button>
            </div>
          </article>
        ))}
      </div>
      {data && data.summary.count > data.reviews.length && (
        <p className="text-sm text-slate-500">Showing latest {data.reviews.length} of {data.summary.count} reviews.</p>
      )}
      {status && <p role="status" className="text-sm font-semibold text-sage-dark">{status}</p>}
    </section>
  );
}
