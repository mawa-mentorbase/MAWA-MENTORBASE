import { CLIENT_WHATSAPP_NUMBER } from "./config";
import { DEFAULT_HERO_IMAGES, isValidHeroImages } from "./hero-slides";
import { COURSE_QUIZZES, isValidCourseQuizzes, type QuizQuestion } from "./quiz";
import type { CourseId } from "./courses";
import { isValidReceivingNumber } from "./whatsapp";

export interface SiteSettings {
  hiringOpen: boolean;
  /** Empty string means "use CLIENT_WHATSAPP_NUMBER". */
  whatsappOverride: string;
  quizQuestions: Record<CourseId, QuizQuestion[]>;
  heroImages: string[];
  courseFees: CourseFees;
}

export interface CourseFee {
  durationMinutes: number;
  price: number;
}

export type CourseFees = Record<CourseId, CourseFee>;

export const DEFAULT_SETTINGS: SiteSettings = {
  hiringOpen: true,
  whatsappOverride: "",
  quizQuestions: COURSE_QUIZZES,
  heroImages: DEFAULT_HERO_IMAGES,
  courseFees: {
    madrasa: { durationMinutes: 40, price: 1999 },
    arabic: { durationMinutes: 40, price: 1999 },
    quran: { durationMinutes: 40, price: 2499 },
  },
};

export function isValidCourseFees(value: unknown): value is CourseFees {
  if (!value || typeof value !== "object") return false;
  const fees = value as Record<string, unknown>;
  return (["arabic", "quran", "madrasa"] as const).every((courseId) => {
    const fee = fees[courseId];
    if (!fee || typeof fee !== "object") return false;
    const { durationMinutes, price } = fee as Record<string, unknown>;
    return Number.isInteger(durationMinutes) && Number(durationMinutes) > 0 && Number(durationMinutes) <= 240
      && Number.isInteger(price) && Number(price) >= 0 && Number(price) <= 1000000;
  });
}

export function isValidSiteSettings(value: unknown): value is SiteSettings {
  if (!value || typeof value !== "object") return false;
  const settings = value as Record<string, unknown>;
  return typeof settings.hiringOpen === "boolean"
    && typeof settings.whatsappOverride === "string"
    && (settings.whatsappOverride === "" || isValidReceivingNumber(settings.whatsappOverride))
    && isValidCourseQuizzes(settings.quizQuestions)
    && isValidHeroImages(settings.heroImages)
    && isValidCourseFees(settings.courseFees);
}

export const activeNumber = (s: SiteSettings) => s.whatsappOverride || CLIENT_WHATSAPP_NUMBER;

export interface SettingsStore {
  load(): Promise<SiteSettings>;
  save(settings: SiteSettings): Promise<void>;
  subscribe(onChange: () => void): () => void;
}

async function responseError(response: Response, fallback: string): Promise<never> {
  const body: unknown = await response.json().catch(() => null);
  if (body && typeof body === "object" && "error" in body && typeof body.error === "string") {
    throw new Error(body.error);
  }
  throw new Error(fallback);
}

const apiStore: SettingsStore = {
  async load() {
    const response = await fetch("/api/settings", { cache: "no-store" });
    if (!response.ok) return responseError(response, "Could not load shared site settings.");
    const body: unknown = await response.json();
    if (!body || typeof body !== "object" || !("settings" in body) || !isValidSiteSettings(body.settings)) {
      throw new Error("The shared site settings returned an invalid response.");
    }
    return body.settings;
  },
  async save(settings) {
    const response = await fetch("/api/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    if (!response.ok) await responseError(response, "Could not save shared site settings.");
  },
  subscribe() {
    return () => undefined;
  },
};

export const settingsStore: SettingsStore = apiStore;
