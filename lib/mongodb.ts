import { MongoClient, type Collection, type Db } from "mongodb";
import type { ReviewDocument } from "./reviews";
import type { SiteSettings } from "./settings-store";

declare global {
  var mawaMongoClientPromise: Promise<MongoClient> | undefined;
}

export interface StoredSettings extends SiteSettings {
  _id: "site-settings";
}

export async function getMongoDb(): Promise<Db> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) throw new Error("MONGODB_URI is not configured.");

  if (!global.mawaMongoClientPromise) {
    const pending = new MongoClient(uri, { maxPoolSize: 10 }).connect();
    global.mawaMongoClientPromise = pending;
    void pending.catch(() => {
      if (global.mawaMongoClientPromise === pending) global.mawaMongoClientPromise = undefined;
    });
  }
  const client = await global.mawaMongoClientPromise;
  return client.db(process.env.MONGODB_DB_NAME?.trim() || "mawa_mentorbase");
}

export async function getSettingsCollection(): Promise<Collection<StoredSettings>> {
  return (await getMongoDb()).collection<StoredSettings>("site_settings");
}

export async function getReviewsCollection(): Promise<Collection<ReviewDocument>> {
  return (await getMongoDb()).collection<ReviewDocument>("reviews");
}
