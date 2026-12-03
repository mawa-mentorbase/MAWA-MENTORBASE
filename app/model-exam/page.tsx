import type { Metadata } from "next";
import { ModelExamPage } from "@/components/ModelExamPage";

export const metadata: Metadata = {
  title: "Model Exam | MA'WA MentorBase",
  description: "Take a course model exam for Arabic, Quran and Tajweed, or Islamic Studies.",
};

export default function ModelExamRoute() {
  return <ModelExamPage />;
}
