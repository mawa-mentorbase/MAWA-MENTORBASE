import { BookOpenText, Landmark, Languages, type LucideIcon } from "lucide-react";

export const MEDIUMS = ["English", "Malayalam"] as const;

export type CourseId = "arabic" | "quran" | "madrasa";

export interface Course {
  id: CourseId;
  title: string;
  summary: string;
  highlights: string[];
  icon: LucideIcon;
}

export const COURSES: Course[] = [
  {
    id: "arabic",
    title: "Arabic Fundamentals & Grammar",
    summary: "Build a strong base in spoken and written Arabic.",
    highlights: ["Spoken and written Arabic basics", "Nahw (syntax)", "Sarf (morphology)", "Vocabulary building"],
    icon: Languages,
  },
  {
    id: "quran",
    title: "Quran & Tajweed",
    summary: "Recite with correct pronunciation and growing confidence.",
    highlights: ["Proper pronunciation (Makharij)", "Tajweed rules", "Recitation fluency", "Hifz support"],
    icon: BookOpenText,
  },
  {
    id: "madrasa",
    title: "Online Madrasa & Islamic Studies",
    summary: "A structured Madrasa curriculum you can join from home.",
    highlights: ["Fiqh (Islamic jurisprudence)", "Aqeedah", "Seerah", "Daily Islamic etiquettes"],
    icon: Landmark,
  },
];

export const TEACHING_SUBJECTS = ["Arabic Grammar", "Quran & Tajweed", "Madrasa & Fiqh"] as const;
export const TEACHING_MEDIUMS = ["English", "Malayalam", "Both"] as const;
