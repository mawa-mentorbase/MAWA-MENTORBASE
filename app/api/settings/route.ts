import { isAdminAuthenticated } from "@/lib/admin-auth";
import { DEFAULT_SETTINGS, isValidSiteSettings } from "@/lib/settings-store";
import { getSettingsCollection } from "@/lib/mongodb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const saved = await (await getSettingsCollection()).findOne({ _id: "site-settings" });
    if (!saved) return Response.json({ settings: DEFAULT_SETTINGS }, { headers: { "Cache-Control": "no-store" } });

    const { _id: _storedId, ...settings } = saved;
    if (!isValidSiteSettings(settings)) {
      console.error("Stored site settings failed validation.");
      return Response.json({ error: "Site settings need administrator attention." }, { status: 500 });
    }

    return Response.json({ settings }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Could not load site settings from MongoDB.", error);
    return Response.json({ error: "Site settings are temporarily unavailable." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return Response.json({ error: "Sign in as an administrator to save site settings." }, { status: 401 });
  }

  let settings: unknown;
  try {
    settings = await request.json();
  } catch {
    return Response.json({ error: "The settings request body must be valid JSON." }, { status: 400 });
  }

  if (!isValidSiteSettings(settings)) {
    return Response.json({ error: "The submitted site settings are invalid." }, { status: 400 });
  }

  try {
    await (await getSettingsCollection()).updateOne(
      { _id: "site-settings" },
      { $set: settings },
      { upsert: true },
    );
    return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Could not save site settings to MongoDB.", error);
    return Response.json({ error: "Could not save site settings. Please try again." }, { status: 503 });
  }
}
