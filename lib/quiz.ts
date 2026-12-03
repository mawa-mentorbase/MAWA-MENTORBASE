import type { CourseId } from "./courses";

export interface QuizQuestion {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const COURSE_QUIZZES: Record<CourseId, QuizQuestion[]> = {
  arabic: [
    {
      prompt: "What is the Arabic word for “book”?",
      options: ["كِتَابٌ", "قَلَمٌ", "بَابٌ", "مَدْرَسَةٌ"],
      correctIndex: 0,
      explanation: "كِتَابٌ (kitāb) means “book.”",
    },
    {
      prompt: "In Arabic grammar, what does an ism refer to?",
      options: ["A noun", "A past-tense verb", "A preposition", "A question mark"],
      correctIndex: 0,
      explanation: "An ism is a noun, such as a person, place, or thing.",
    },
    {
      prompt: "Which word is a past-tense verb?",
      options: ["كِتَابٌ (book)", "كَتَبَ (he wrote)", "فِي (in)", "قَلَمٌ (pen)"],
      correctIndex: 1,
      explanation: "كَتَبَ means “he wrote,” so it is a past-tense verb.",
    },
    {
      prompt: "What is the plural form of كِتَابٌ (book)?",
      options: ["كُتُبٌ", "كَاتِبٌ", "مَكْتَبٌ", "كِتَابَةٌ"],
      correctIndex: 0,
      explanation: "كُتُبٌ (kutub) is the plural of كِتَابٌ.",
    },
    {
      prompt: "In الطَّالِبُ, what does the prefix ال (al-) indicate?",
      options: ["A question", "“The” (the definite article)", "A past action", "“And”"],
      correctIndex: 1,
      explanation: "ال is the definite article, commonly translated as “the.”",
    },
  ],
  quran: [
    {
      prompt: "What does Tajweed help a person do?",
      options: [
        "Recite the Quran with correct pronunciation and rules",
        "Translate every Arabic word",
        "Memorize without listening",
        "Write Arabic from right to left",
      ],
      correctIndex: 0,
      explanation: "Tajweed teaches the rules for correct Quranic recitation.",
    },
    {
      prompt: "How long is a natural madd (Madd Asli) generally held?",
      options: ["One count", "Two counts", "Four counts", "Six counts"],
      correctIndex: 1,
      explanation: "A natural madd is generally prolonged for two counts.",
    },
    {
      prompt: "Which term describes nasalization in Quranic recitation?",
      options: ["Idgham", "Ghunnah", "Qalqalah", "Waqf"],
      correctIndex: 1,
      explanation: "Ghunnah is the nasal sound heard in specific recitation rules.",
    },
    {
      prompt: "Where are the letters ب (baa) and م (meem) articulated?",
      options: ["The lips", "The throat", "The tip of the tongue", "The nose"],
      correctIndex: 0,
      explanation: "Both ب and م are articulated using the lips.",
    },
    {
      prompt: "What does makharij refer to in Tajweed?",
      options: ["The articulation points of letters", "The length of a verse", "The pauses between chapters", "The meaning of a word"],
      correctIndex: 0,
      explanation: "Makharij are the places from which Arabic letters are pronounced.",
    },
  ],
  madrasa: [
    {
      prompt: "What is the first pillar of Islam?",
      options: ["Salah", "Shahadah", "Zakah", "Hajj"],
      correctIndex: 1,
      explanation: "The Shahadah, the declaration of faith, is the first pillar of Islam.",
    },
    {
      prompt: "How many obligatory prayers are there each day?",
      options: ["Three", "Four", "Five", "Seven"],
      correctIndex: 2,
      explanation: "Muslims perform five obligatory prayers each day.",
    },
    {
      prompt: "Which direction do Muslims face during Salah?",
      options: ["The direction of Madinah", "The Qiblah, toward the Ka'bah", "The direction of sunrise", "Any direction"],
      correctIndex: 1,
      explanation: "The Qiblah is the direction toward the Ka'bah in Makkah.",
    },
    {
      prompt: "What is the Prophet Muhammad's migration from Makkah to Madinah called?",
      options: ["Hijrah", "Hajj", "Umrah", "Adhan"],
      correctIndex: 0,
      explanation: "The migration from Makkah to Madinah is known as the Hijrah.",
    },
    {
      prompt: "In which month do Muslims fast?",
      options: ["Muharram", "Rajab", "Ramadan", "Shawwal"],
      correctIndex: 2,
      explanation: "The obligatory fasting month is Ramadan.",
    },
  ],
};

export function isValidCourseQuizzes(value: unknown): value is Record<CourseId, QuizQuestion[]> {
  if (!value || typeof value !== "object") return false;
  const quizzes = value as Record<string, unknown>;

  return (["arabic", "quran", "madrasa"] as const).every((courseId) => {
    const questions = quizzes[courseId];
    if (!Array.isArray(questions) || questions.length === 0) return false;

    return questions.every((question) => {
      if (!question || typeof question !== "object") return false;
      const item = question as Record<string, unknown>;
      const options = item.options;
      const correctIndex = item.correctIndex;
      return typeof item.prompt === "string"
        && item.prompt.trim().length > 0
        && Array.isArray(options)
        && options.length === 4
        && options.every((option) => typeof option === "string" && option.trim().length > 0)
        && typeof correctIndex === "number"
        && Number.isInteger(correctIndex)
        && correctIndex >= 0
        && correctIndex < options.length
        && typeof item.explanation === "string"
        && item.explanation.trim().length > 0;
    });
  });
}
