export const HERO_SLIDES = [
  { id: "online", image: "/images/slide-online.png", title: "MA'WA MentorBase: your online Madrasa", text: "Arabic, Quran and Islamic studies with a mentor, from wherever you are." },
  { id: "quran", image: "/images/slide-quran.png", title: "Learn Quran & Tajweed with guidance", text: "Work on Makharij, Tajweed rules, recitation fluency and Hifz." },
  { id: "architecture", image: "/images/slide-architecture.png", title: "Islamic knowledge, step by step", text: "A structured curriculum in Fiqh, Aqeedah, Seerah and daily etiquettes." },
] as const;

export const DEFAULT_HERO_IMAGES = HERO_SLIDES.map(({ image }) => image);
export const MAX_HERO_IMAGE_FILE_BYTES = 15_000_000;
export const MAX_HERO_IMAGE_OUTPUT_BYTES = 400_000;
const MAX_HERO_IMAGE_DATA_URL_LENGTH = 550_000;

export function isValidHeroImages(value: unknown): value is string[] {
  if (!Array.isArray(value) || value.length !== HERO_SLIDES.length) return false;

  return value.every((image, index) =>
    typeof image === "string"
    && (image === DEFAULT_HERO_IMAGES[index]
      || (image.length <= MAX_HERO_IMAGE_DATA_URL_LENGTH
        && /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(image))),
  );
}
