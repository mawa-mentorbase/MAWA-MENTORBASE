import { SITE_NAME } from "./config";

const DIVIDER = "-----------------------------------";

/** Collapses line breaks so a field value cannot add fake lines to the message. */
const clean = (value: string) => value.replace(/\s+/g, " ").trim();

function buildMessage(title: string, rows: [string, string][]) {
  return [`*${title} - ${SITE_NAME}*`, DIVIDER, ...rows.map(([k, v]) => `*${k}:* ${clean(v)}`)].join("\n");
}

export interface StudentInquiry {
  course: string; medium: string; name: string; age: string; grade: string;
  phone: string; whatsapp: string; location: string;
}

export const studentMessage = (d: StudentInquiry) =>
  buildMessage("New Student Admission Inquiry", [
    ["Course", d.course], ["Medium", d.medium], ["Student Name", d.name], ["Age", d.age], ["Grade", d.grade],
    ["Phone", d.phone], ["WhatsApp", d.whatsapp], ["Location", d.location],
  ]);

export interface TeacherApplication {
  name: string; location: string; whatsapp: string;
  qualifications: string; experience: string; subject: string; medium: string;
}

export const teacherMessage = (d: TeacherApplication) =>
  buildMessage("New Teacher Application", [
    ["Teacher Name", d.name], ["Location", d.location], ["WhatsApp", d.whatsapp],
    ["Qualifications", d.qualifications], ["Teaching Experience", d.experience],
    ["Preferred Subject", d.subject], ["Medium of Instruction", d.medium],
  ]);

export interface McqQuizResult {
  studentName: string;
  studentClass: string;
  course: string;
  score: number;
  total: number;
  percentage: number;
  answers: { questionNumber: number; selectedOption: string; isCorrect: boolean }[];
}

export const mcqQuizResultMessage = (result: McqQuizResult) =>
  [
    `*${SITE_NAME} - Model Exam Result*`,
    DIVIDER,
    `*Student Name:* ${clean(result.studentName)}`,
    `*Class:* ${clean(result.studentClass)}`,
    `*Course:* ${clean(result.course)}`,
    `*Score:* ${result.score} / ${result.total} (${result.percentage}%)`,
    "",
    "*Answers Summary:*",
    ...result.answers.map(({ questionNumber, selectedOption, isCorrect }) =>
      `${questionNumber}. Q${questionNumber}: ${clean(selectedOption)} (${isCorrect ? "Correct" : "Wrong"})`),
  ].join("\n");

export const whatsappUrl = (number: string, text: string) =>
  `https://wa.me/${number}?text=${encodeURIComponent(text)}`;

export const isValidPhone = (value: string) => {
  const digits = value.replace(/\D/g, "");
  return /^\+?[\d\s()-]+$/.test(value.trim()) && digits.length >= 7 && digits.length <= 15;
};

/** wa.me needs the full international number as digits only. */
export const isValidReceivingNumber = (value: string) => /^[1-9]\d{9,14}$/.test(value);
