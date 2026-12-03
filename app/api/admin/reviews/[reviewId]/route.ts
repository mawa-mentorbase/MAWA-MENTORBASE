import { ObjectId } from "mongodb";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getReviewsCollection } from "@/lib/mongodb";

export const runtime = "nodejs";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ reviewId: string }> },
) {
  if (!(await isAdminAuthenticated())) {
    return Response.json({ error: "Sign in as an administrator to remove reviews." }, { status: 401 });
  }

  const { reviewId } = await params;
  if (!/^[a-f\d]{24}$/i.test(reviewId)) {
    return Response.json({ error: "The review ID is invalid." }, { status: 400 });
  }

  try {
    const result = await (await getReviewsCollection()).deleteOne({ _id: new ObjectId(reviewId) });
    if (result.deletedCount === 0) return Response.json({ error: "Review not found." }, { status: 404 });
    return Response.json({ deleted: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Could not remove review from MongoDB.", error);
    return Response.json({ error: "Could not remove the review. Please try again." }, { status: 503 });
  }
}
