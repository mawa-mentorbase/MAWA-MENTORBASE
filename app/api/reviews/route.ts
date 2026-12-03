import { getReviewsCollection } from "@/lib/mongodb";
import { isValidReviewSubmission, type ReviewDocument } from "@/lib/reviews";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const collection = await getReviewsCollection();
    const [summary, storedReviews] = await Promise.all([
      collection.aggregate<{ _id: null; count: number; average: number }>([
        { $group: { _id: null, count: { $sum: 1 }, average: { $avg: "$rating" } } },
      ]).next(),
      collection.find().sort({ createdAt: -1 }).limit(100).toArray(),
    ]);

    return Response.json({
      reviews: storedReviews.map(({ _id, ...review }) => ({
        ...review,
        id: _id.toHexString(),
        createdAt: review.createdAt.toISOString(),
      })),
      summary: { count: summary?.count ?? 0, average: summary?.average ?? 0 },
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Could not load reviews from MongoDB.", error);
    return Response.json({ error: "Reviews are temporarily unavailable." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) {
    return Response.json({ error: "Review submissions must come from this website." }, { status: 403 });
  }

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 16_000) {
    return Response.json({ error: "The review is too large." }, { status: 413 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "The review request must be valid JSON." }, { status: 400 });
  }

  if (!isValidReviewSubmission(body)) {
    return Response.json({ error: "Provide a 1–5 star rating and a review between 10 and 1,000 characters." }, { status: 400 });
  }

  const fields = body;
  const review: ReviewDocument = {
    rating: fields.rating,
    displayName: fields.displayName?.replace(/\s+/g, " ").trim() || "Anonymous",
    comment: fields.comment.replace(/\r\n?/g, "\n").trim(),
    createdAt: new Date(),
  };

  try {
    const result = await (await getReviewsCollection()).insertOne(review);
    return Response.json({
      review: {
        ...review,
        id: result.insertedId.toHexString(),
        createdAt: review.createdAt.toISOString(),
      },
    }, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Could not save a review to MongoDB.", error);
    return Response.json({ error: "Could not publish your review. Please try again." }, { status: 503 });
  }
}
