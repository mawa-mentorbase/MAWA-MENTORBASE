"use client";

import { useState, type FormEvent, type KeyboardEvent } from "react";
import { BadgeCheck, BookOpenCheck, MessageCircle, RotateCcw } from "lucide-react";
import { CLIENT_WHATSAPP_NUMBER } from "@/lib/config";
import { COURSES, type CourseId } from "@/lib/courses";
import { COURSE_QUIZZES } from "@/lib/quiz";
import { mcqQuizResultMessage, whatsappUrl } from "@/lib/whatsapp";
import { SectionHeading } from "./Features";
import { useSettings } from "./SettingsProvider";

interface StudentInfo {
  name: string;
  studentClass: string;
}

interface QuizSession {
  student: StudentInfo;
  answers: Record<number, number>;
  submitted: boolean;
}

const initialStudent: StudentInfo = { name: "", studentClass: "" };

function feedbackFor(percentage: number) {
  if (percentage === 100) return "Excellent work — you’ve mastered these foundations!";
  if (percentage >= 70) return "Great effort! Keep practicing to strengthen your knowledge.";
  if (percentage >= 40) return "Good start! Review the explanations and try again.";
  return "Every attempt is progress—review the answers and give it another try.";
}

export function Quiz() {
  const { settings } = useSettings();
  const [activeCourseId, setActiveCourseId] = useState<CourseId>(COURSES[0].id);
  const [student, setStudent] = useState(initialStudent);
  const [sessions, setSessions] = useState<Partial<Record<CourseId, QuizSession>>>({});
  const [confirmIncomplete, setConfirmIncomplete] = useState(false);

  const activeCourse = COURSES.find(({ id }) => id === activeCourseId) ?? COURSES[0];
  const questions = settings.quizQuestions[activeCourse.id] ?? COURSE_QUIZZES[activeCourse.id];
  const session = sessions[activeCourse.id];
  const answeredCount = session ? Object.keys(session.answers).length : 0;
  const score = session
    ? questions.reduce((total, question, index) => total + Number(session.answers[index] === question.correctIndex), 0)
    : 0;
  const percentage = Math.round((score / questions.length) * 100);

  const startQuiz = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = student.name.trim();
    const studentClass = student.studentClass.trim();
    if (!name || !studentClass) return;

    setSessions((current) => ({
      ...current,
      [activeCourse.id]: { student: { name, studentClass }, answers: {}, submitted: false },
    }));
    setConfirmIncomplete(false);
  };

  const selectCourse = (courseId: CourseId) => {
    setActiveCourseId(courseId);
    setConfirmIncomplete(false);
  };

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const direction = event.key === "ArrowRight" ? 1 : -1;
    const nextCourse = COURSES[(index + direction + COURSES.length) % COURSES.length];
    selectCourse(nextCourse.id);
    document.getElementById(`quiz-tab-${nextCourse.id}`)?.focus();
  };

  const chooseAnswer = (questionIndex: number, optionIndex: number) => {
    setSessions((current) => {
      const currentSession = current[activeCourse.id];
      if (!currentSession || currentSession.submitted) return current;
      return {
        ...current,
        [activeCourse.id]: {
          ...currentSession,
          answers: { ...currentSession.answers, [questionIndex]: optionIndex },
        },
      };
    });
    setConfirmIncomplete(false);
  };

  const finishQuiz = () => {
    if (!session || session.submitted) return;
    if (answeredCount < questions.length) {
      setConfirmIncomplete(true);
      return;
    }
    setSessions((current) => {
      const currentSession = current[activeCourse.id];
      if (!currentSession) return current;
      return { ...current, [activeCourse.id]: { ...currentSession, submitted: true } };
    });
  };

  const submitIncompleteQuiz = () => {
    setSessions((current) => {
      const currentSession = current[activeCourse.id];
      if (!currentSession) return current;
      return { ...current, [activeCourse.id]: { ...currentSession, submitted: true } };
    });
    setConfirmIncomplete(false);
  };

  const retakeQuiz = () => {
    if (!session) return;
    setSessions((current) => ({
      ...current,
      [activeCourse.id]: { student: session.student, answers: {}, submitted: false },
    }));
    setConfirmIncomplete(false);
  };

  const resultMessage = session && mcqQuizResultMessage({
    studentName: session.student.name,
    studentClass: session.student.studentClass,
    course: activeCourse.title,
    score,
    total: questions.length,
    percentage,
    answers: questions.map((question, index) => {
      const selectedIndex = session.answers[index];
      return {
        questionNumber: index + 1,
        selectedOption: selectedIndex === undefined ? "Not answered" : question.options[selectedIndex],
        isCorrect: selectedIndex === question.correctIndex,
      };
    }),
  });

  return (
    <section id="model-exam" className="px-4 py-16 sm:py-20">
      <div className="mx-auto max-w-4xl">
        <SectionHeading badge="Model Exam" icon={BookOpenCheck} title="Take a course model exam" text="Answer questions, check your understanding, and review helpful explanations." />

        <div className="overflow-hidden rounded-3xl border border-sage/20 bg-white/90 shadow-xl shadow-navy/5 backdrop-blur-sm">
          <div role="tablist" aria-label="Choose a course model exam" className="grid grid-cols-1 border-b border-slate-200 sm:grid-cols-3">
            {COURSES.map(({ id, title }, index) => (
              <button
                key={id}
                id={`quiz-tab-${id}`}
                type="button"
                role="tab"
                aria-selected={activeCourseId === id}
                aria-controls="quiz-panel"
                tabIndex={activeCourseId === id ? 0 : -1}
                onClick={() => selectCourse(id)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
                className={`min-h-12 border-b-2 px-4 py-3 text-sm font-bold transition-colors focus-visible:outline-offset-[-3px] sm:min-h-16 ${
                  activeCourseId === id
                    ? "border-sage bg-sage/10 text-sage-dark"
                    : "border-transparent text-slate-600 hover:bg-slate-50 hover:text-navy"
                }`}
              >
                {title}
              </button>
            ))}
          </div>

          <div id="quiz-panel" role="tabpanel" aria-labelledby={`quiz-tab-${activeCourse.id}`} className="p-5 sm:p-8">
            <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-sm font-bold uppercase tracking-wide text-sage-dark">Model Exam</p>
                <h3 className="mt-1 text-2xl font-extrabold tracking-tight">{activeCourse.title}</h3>
                <p className="mt-1 text-sm text-slate-600">{questions.length} questions</p>
              </div>
              {session && !session.submitted && (
                <span className="rounded-full bg-sage/10 px-4 py-2 text-sm font-bold text-sage-dark">
                  Answered {answeredCount} of {questions.length}
                </span>
              )}
            </div>

            {!session && (
              <form onSubmit={startQuiz} className="rounded-2xl bg-mist p-5 sm:p-6">
                <p className="mb-5 text-slate-700">Enter your details before starting. Your progress is kept while you switch between course model exams.</p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm font-bold" htmlFor="quiz-student-name">
                    Student Name
                    <input
                      id="quiz-student-name"
                      required
                      maxLength={60}
                      autoComplete="name"
                      value={student.name}
                      onChange={(event) => setStudent((current) => ({ ...current, name: event.target.value }))}
                      className="mt-2 min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 font-normal outline-none transition focus:border-sage focus:ring-2 focus:ring-sage/20"
                    />
                  </label>
                  <label className="block text-sm font-bold" htmlFor="quiz-student-class">
                    Class / Grade
                    <input
                      id="quiz-student-class"
                      required
                      maxLength={40}
                      autoComplete="off"
                      value={student.studentClass}
                      onChange={(event) => setStudent((current) => ({ ...current, studentClass: event.target.value }))}
                      className="mt-2 min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 font-normal outline-none transition focus:border-sage focus:ring-2 focus:ring-sage/20"
                    />
                  </label>
                </div>
                <button
                  type="submit"
                  disabled={!student.name.trim() || !student.studentClass.trim()}
                  className="mt-5 min-h-12 w-full rounded-xl bg-navy px-5 py-3 font-bold text-white transition duration-200 hover:bg-navy-deep disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                >
                  Start Model Exam
                </button>
              </form>
            )}

            {session && !session.submitted && (
              <div>
                <p className="mb-5 rounded-xl bg-sage/10 px-4 py-3 text-sm font-medium text-sage-dark">
                  {session.student.name} · Class / Grade: {session.student.studentClass}
                </p>
                <div className="mb-6 h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-label="Model Exam progress" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={answeredCount}>
                  <div className="h-full rounded-full bg-sage transition-[width] duration-300" style={{ width: `${(answeredCount / questions.length) * 100}%` }} />
                </div>

                <div className="space-y-5">
                  {questions.map((question, questionIndex) => (
                    <fieldset key={`${activeCourse.id}-${questionIndex}`} className="rounded-2xl border border-slate-200 p-4 sm:p-5">
                      <legend className="px-1 text-base font-bold leading-relaxed">
                        {questionIndex + 1}. {question.prompt}
                      </legend>
                      <div className="mt-2 grid gap-2 sm:grid-cols-2">
                        {question.options.map((option, optionIndex) => {
                          const inputId = `quiz-${activeCourse.id}-${questionIndex}-${optionIndex}`;
                          const isSelected = session.answers[questionIndex] === optionIndex;
                          return (
                            <label
                              key={option}
                              htmlFor={inputId}
                              className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 text-sm transition-colors ${
                                isSelected ? "border-sage bg-sage/10 text-navy" : "border-slate-200 hover:border-sage/50 hover:bg-mist"
                              }`}
                            >
                              <input
                                id={inputId}
                                type="radio"
                                name={`quiz-${activeCourse.id}-${questionIndex}`}
                                value={optionIndex}
                                checked={isSelected}
                                onChange={() => chooseAnswer(questionIndex, optionIndex)}
                                className="size-4 accent-sage-dark"
                              />
                              <span>{option}</span>
                            </label>
                          );
                        })}
                      </div>
                    </fieldset>
                  ))}
                </div>

                {confirmIncomplete && (
                  <div role="status" className="mt-5 rounded-xl border border-gold/40 bg-amber-50 p-4">
                    <p className="font-semibold">You have {questions.length - answeredCount} unanswered question{questions.length - answeredCount === 1 ? "" : "s"}. Would you like to submit anyway?</p>
                    <div className="mt-3 flex flex-wrap gap-3">
                      <button type="button" onClick={submitIncompleteQuiz} className="min-h-11 rounded-lg bg-navy px-4 py-2 font-bold text-white transition hover:bg-navy-deep">Submit anyway</button>
                      <button type="button" onClick={() => setConfirmIncomplete(false)} className="min-h-11 rounded-lg border border-slate-300 px-4 py-2 font-bold transition hover:bg-white">Continue answering</button>
                    </div>
                  </div>
                )}

                <button type="button" onClick={finishQuiz} className="mt-6 min-h-12 w-full rounded-xl bg-navy px-5 py-3 font-bold text-white transition duration-200 hover:bg-navy-deep sm:w-auto">
                  Submit Model Exam
                </button>
              </div>
            )}

            {session?.submitted && resultMessage && (
              <div>
                <div className="rounded-2xl bg-sage/10 p-5 sm:p-6">
                  <div className="flex items-start gap-3">
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-sage text-white"><BadgeCheck className="size-6" /></span>
                    <div>
                      <p className="font-bold text-sage-dark">Result Summary</p>
                      <h4 className="mt-1 text-xl font-extrabold">{session.student.name} · Class / Grade: {session.student.studentClass}</h4>
                      <p className="mt-1 text-sm text-slate-700">{activeCourse.title}</p>
                    </div>
                  </div>
                  <div className="mt-5 flex flex-wrap items-end gap-x-4 gap-y-1">
                    <p className="text-3xl font-extrabold">{score} <span className="text-lg font-semibold text-slate-500">/ {questions.length}</span></p>
                    <p className="text-lg font-bold text-sage-dark">{percentage}%</p>
                  </div>
                  <p className="mt-2 text-slate-700">{feedbackFor(percentage)}</p>
                </div>

                <h4 className="mt-7 text-lg font-extrabold">Question-by-question review</h4>
                <ol className="mt-3 space-y-3">
                  {questions.map((question, questionIndex) => {
                    const selectedIndex = session.answers[questionIndex];
                    const isCorrect = selectedIndex === question.correctIndex;
                    return (
                      <li key={`${activeCourse.id}-result-${questionIndex}`} className="rounded-xl border border-slate-200 p-4">
                        <p className="font-bold">{questionIndex + 1}. {question.prompt}</p>
                        <p className="mt-2 text-sm text-slate-700">Your answer: {selectedIndex === undefined ? "Not answered" : question.options[selectedIndex]}</p>
                        <p className="mt-1 text-sm text-slate-700">Correct answer: {question.options[question.correctIndex]}</p>
                        <p className="mt-2 text-sm leading-relaxed text-slate-600">{question.explanation}</p>
                        <p className={`mt-2 text-sm font-bold ${isCorrect ? "text-sage-dark" : "text-rose-700"}`}>{isCorrect ? "Correct" : "Review this answer"}</p>
                      </li>
                    );
                  })}
                </ol>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <a
                    href={whatsappUrl(CLIENT_WHATSAPP_NUMBER, resultMessage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-navy px-5 py-3 text-center font-bold text-white transition duration-200 hover:bg-navy-deep"
                  >
                    <MessageCircle className="size-5" /> Send Result on WhatsApp
                  </a>
                  <button type="button" onClick={retakeQuiz} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-navy px-5 py-3 font-bold text-navy transition hover:bg-navy/5">
                    <RotateCcw className="size-4" /> Retake Model Exam
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
