export interface ReviewSubmission {
  rating: number;
  displayName?: string;
  comment: string;
  consent: true;
}

export interface PublicReview {
  id: string;
  rating: number;
  displayName: string;
  comment: string;
  createdAt: string;
}

export interface ReviewDocument {
  rating: number;
  displayName: string;
  comment: string;
  createdAt: Date;
}

export interface ReviewSummary {
  count: number;
  average: number;
}

export interface ReviewResponse {
  reviews: PublicReview[];
  summary: ReviewSummary;
}

export function isValidReviewSubmission(value: unknown): value is ReviewSubmission {
  if (!value || typeof value !== "object") return false;
  const submission = value as Record<string, unknown>;
  if (!Number.isInteger(submission.rating) || Number(submission.rating) < 1 || Number(submission.rating) > 5) return false;
  if (typeof submission.comment !== "string") return false;
  const comment = submission.comment.trim();
  if (comment.length < 10 || comment.length > 1000) return false;
  if (submission.displayName !== undefined && typeof submission.displayName !== "string") return false;
  if (typeof submission.displayName === "string" && submission.displayName.trim().length > 50) return false;
  return submission.consent === true;
}

export function isReviewResponse(value: unknown): value is ReviewResponse {
  if (!value || typeof value !== "object") return false;
  const response = value as Record<string, unknown>;
  if (!Array.isArray(response.reviews) || !response.summary || typeof response.summary !== "object") return false;

  const summary = response.summary as Record<string, unknown>;
  if (!Number.isInteger(summary.count) || Number(summary.count) < 0
    || typeof summary.average !== "number" || !Number.isFinite(summary.average)) return false;

  return response.reviews.every((review) => {
    if (!review || typeof review !== "object") return false;
    const item = review as Record<string, unknown>;
    return typeof item.id === "string"
      && typeof item.displayName === "string"
      && typeof item.comment === "string"
      && typeof item.createdAt === "string"
      && Number.isInteger(item.rating)
      && Number(item.rating) >= 1
      && Number(item.rating) <= 5;
  });
}
