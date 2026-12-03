"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { ExternalLink, ImagePlus, Lock, LogOut, Plus, RotateCcw, Trash2 } from "lucide-react";
import { CLIENT_WHATSAPP_NUMBER } from "@/lib/config";
import { HERO_SLIDES, isValidHeroImages, MAX_HERO_IMAGE_FILE_BYTES, MAX_HERO_IMAGE_OUTPUT_BYTES } from "@/lib/hero-slides";
import { activeNumber, isValidCourseFees, type CourseFees } from "@/lib/settings-store";
import { COURSES, type CourseId } from "@/lib/courses";
import { COURSE_QUIZZES, isValidCourseQuizzes, type QuizQuestion } from "@/lib/quiz";
import { isValidReceivingNumber, whatsappUrl } from "@/lib/whatsapp";
import { inputClass } from "./Field";
import { Logo } from "./Logo";
import { AdminReviewManager } from "./AdminReviewManager";
import { useSettings } from "./SettingsProvider";

const card = "rounded-2xl border border-slate-200 bg-white p-5";
const primary = "rounded-lg bg-navy px-4 py-3 font-bold text-white hover:bg-navy-deep";

async function readHeroImageFile(file: File) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    throw new Error("Choose a JPG, PNG, or WebP image.");
  }
  if (file.size > MAX_HERO_IMAGE_FILE_BYTES) {
    throw new Error("Each slideshow image must be 15 MB or smaller.");
  }

  const bitmap = await createImageBitmap(file);
  try {
    const maxSide = 1600;
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    let width = Math.max(1, Math.round(bitmap.width * scale));
    let height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Could not prepare the selected image.");

    const draw = () => {
      canvas.width = width;
      canvas.height = height;
      context.fillStyle = "#fff";
      context.fillRect(0, 0, width, height);
      context.drawImage(bitmap, 0, 0, width, height);
    };
    const encode = (quality: number) => new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Could not optimize the selected image."));
      }, "image/jpeg", quality);
    });

    draw();
    let blob = await encode(0.8);
    if (blob.size > MAX_HERO_IMAGE_OUTPUT_BYTES) {
      width = Math.max(1, Math.round(width * 0.75));
      height = Math.max(1, Math.round(height * 0.75));
      draw();
      blob = await encode(0.65);
    }
    if (blob.size > MAX_HERO_IMAGE_OUTPUT_BYTES) {
      throw new Error("This image is too detailed to optimize for upload. Choose a smaller image.");
    }

    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") resolve(reader.result);
        else reject(new Error("Could not read the selected image."));
      };
      reader.onerror = () => reject(reader.error ?? new Error("Could not read the selected image."));
      reader.readAsDataURL(blob);
    });
  } finally {
    bitmap.close();
  }
}

function copyQuizQuestions(quizzes: Record<CourseId, QuizQuestion[]>) {
  return {
    arabic: quizzes.arabic.map((question) => ({ ...question, options: [...question.options] })),
    quran: quizzes.quran.map((question) => ({ ...question, options: [...question.options] })),
    madrasa: quizzes.madrasa.map((question) => ({ ...question, options: [...question.options] })),
  };
}

export function AdminDashboard({ initialAuthenticated }: { initialAuthenticated: boolean }) {
  const [unlocked, setUnlocked] = useState(initialAuthenticated);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);
  const { ready } = useSettings();

  const login = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoggingIn(true);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const body: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        const message = body && typeof body === "object" && "error" in body && typeof body.error === "string"
          ? body.error
          : "Could not sign in. Please try again.";
        setError(message);
        return;
      }
      setUnlocked(true);
      setPassword("");
    } catch {
      setError("Could not reach the sign-in service. Please try again.");
    } finally {
      setLoggingIn(false);
    }
  };

  const logout = async () => {
    const response = await fetch("/api/admin/logout", { method: "POST" });
    if (!response.ok) throw new Error("Could not end the admin session.");
    setUnlocked(false);
  };

  return (
    <main className="mx-auto max-w-lg px-4 py-8">
      <div className="mb-6 flex justify-center"><Logo className="h-16" /></div>
      {!unlocked ? (
        <form onSubmit={login} className={`${card} space-y-4`}>
          <h1 className="flex items-center gap-2 text-xl font-extrabold"><Lock className="size-5 text-gold" /> Admin Login</h1>
          <div>
            <label htmlFor="admin-email" className="mb-1 block text-sm font-semibold">Admin email</label>
            <input id="admin-email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="admin-password" className="mb-1 block text-sm font-semibold">Password</label>
            <input id="admin-password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} />
          </div>
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <button type="submit" disabled={loggingIn} className={`${primary} w-full disabled:opacity-60`}>{loggingIn ? "Signing in…" : "Sign in"}</button>
        </form>
      ) : !ready ? <p className="text-center">Loading settings…</p> : <Controls onLogout={logout} />}
      <p className="mt-6 text-center"><Link href="/" className="font-semibold underline">Back to website</Link></p>
    </main>
  );
}

function Controls({ onLogout }: { onLogout: () => Promise<void> }) {
  const { settings, update } = useSettings();
  const [number, setNumber] = useState(activeNumber(settings));
  const [status, setStatus] = useState("");
  const [quizQuestions, setQuizQuestions] = useState(() => copyQuizQuestions(settings.quizQuestions));
  const [quizStatus, setQuizStatus] = useState("");
  const [heroImages, setHeroImages] = useState(() => [...settings.heroImages]);
  const [heroStatus, setHeroStatus] = useState("");
  const [courseFees, setCourseFees] = useState<CourseFees>(() => ({
    arabic: { ...settings.courseFees.arabic },
    quran: { ...settings.courseFees.quran },
    madrasa: { ...settings.courseFees.madrasa },
  }));
  const [feesStatus, setFeesStatus] = useState("");
  const valid = isValidReceivingNumber(number);

  useEffect(() => {
    setQuizQuestions(copyQuizQuestions(settings.quizQuestions));
  }, [settings.quizQuestions]);

  useEffect(() => {
    setHeroImages([...settings.heroImages]);
  }, [settings.heroImages]);

  useEffect(() => {
    setCourseFees({
      arabic: { ...settings.courseFees.arabic },
      quran: { ...settings.courseFees.quran },
      madrasa: { ...settings.courseFees.madrasa },
    });
  }, [settings.courseFees]);

  const save = async (patch: Parameters<typeof update>[0], success: string) =>
    setStatus((await update(patch)) ? success : "Could not save. Check the database connection and admin session.");

  const updateQuestion = (courseId: CourseId, questionIndex: number, patch: Partial<QuizQuestion>) => {
    setQuizQuestions((current) => ({
      ...current,
      [courseId]: current[courseId].map((question, index) =>
        index === questionIndex ? { ...question, ...patch } : question),
    }));
    setQuizStatus("");
  };

  const addQuestion = (courseId: CourseId) => {
    setQuizQuestions((current) => ({
      ...current,
      [courseId]: [
        ...current[courseId],
        { prompt: "", options: ["", "", "", ""], correctIndex: 0, explanation: "" },
      ],
    }));
    setQuizStatus("New question added. Complete it and save the Model Exam questions.");
  };

  const removeQuestion = (courseId: CourseId, questionIndex: number) => {
    if (quizQuestions[courseId].length <= 1) {
      setQuizStatus("Each course must have at least one question.");
      return;
    }

    setQuizQuestions((current) => ({
      ...current,
      [courseId]: current[courseId].filter((_, index) => index !== questionIndex),
    }));
    setQuizStatus(`Question ${questionIndex + 1} removed from the draft. Save Model Exam questions to apply the change.`);
  };

  const saveQuizQuestions = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isValidCourseQuizzes(quizQuestions)) {
      setQuizStatus("Please complete each question, answer option, and explanation before saving.");
      return;
    }
    setQuizStatus((await update({ quizQuestions }))
      ? "Model Exam questions saved."
      : "Could not save Model Exam questions. Check the database connection and admin session.");
  };

  const changeHeroImage = async (imageIndex: number, event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const image = await readHeroImageFile(file);
      setHeroImages((current) => current.map((existing, index) => index === imageIndex ? image : existing));
      setHeroStatus("Image selected. Save slideshow images to apply it.");
    } catch (error) {
      setHeroStatus(error instanceof Error ? error.message : "Could not read the selected image.");
    } finally {
      event.target.value = "";
    }
  };

  const saveHeroImages = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isValidHeroImages(heroImages)) {
      setHeroStatus("One or more slideshow images are invalid. Choose JPG, PNG, or WebP images optimized for upload.");
      return;
    }
    setHeroStatus((await update({ heroImages }))
      ? "Slideshow images saved."
      : "Could not save slideshow images. Check the database connection and admin session.");
  };

  const saveCourseFees = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isValidCourseFees(courseFees)) {
      setFeesStatus("Enter a duration from 1 to 240 minutes and a fee from ₹0 to ₹10,00,000 for each course.");
      return;
    }
    setFeesStatus((await update({ courseFees }))
      ? "Course fees saved."
      : "Could not save course fees. Check the database connection and admin session.");
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-extrabold">Admin Dashboard</h1>
        <button
          type="button"
          onClick={async () => {
            try {
              await onLogout();
            } catch {
              setStatus("Could not log out. Please try again.");
            }
          }}
          className="flex min-h-11 items-center gap-1.5 font-semibold"
        >
          <LogOut className="size-4" /> Log out
        </button>
      </div>
      <p className="rounded-lg border border-sage/30 bg-sage/10 p-3 text-sm">Changes are saved to the shared site database and become visible to all visitors.</p>

      <div className={`${card} flex items-center justify-between gap-4`}>
        <div>
          <p id="hiring-label" className="font-bold">Show &apos;Teacher Hiring&apos; Button on Website</p>
          <p className="text-sm text-slate-600">Currently {settings.hiringOpen ? "ON: visible" : "OFF: hidden"}</p>
        </div>
        <button
          type="button" role="switch" aria-checked={settings.hiringOpen} aria-labelledby="hiring-label"
          onClick={() => save({ hiringOpen: !settings.hiringOpen }, `Hiring turned ${settings.hiringOpen ? "OFF" : "ON"}.`)}
          className={`relative h-8 w-14 shrink-0 rounded-full transition-colors ${settings.hiringOpen ? "bg-sage" : "bg-slate-300"}`}
        >
          <span className={`absolute left-1 top-1 size-6 rounded-full bg-white shadow transition-transform ${settings.hiringOpen ? "translate-x-6" : ""}`} />
        </button>
      </div>

      <form
        className={`${card} space-y-3`}
        onSubmit={(e) => { e.preventDefault(); if (valid) save({ whatsappOverride: number === CLIENT_WHATSAPP_NUMBER ? "" : number }, "WhatsApp number saved."); }}
      >
        <label htmlFor="receiver" className="block font-bold">WhatsApp receiving number</label>
        <input id="receiver" inputMode="numeric" value={number} onChange={(e) => { setNumber(e.target.value.replace(/[\s+()-]/g, "")); setStatus(""); }} aria-invalid={!valid} aria-describedby="receiver-help" className={inputClass} />
        <p id="receiver-help" className={`text-sm ${valid ? "text-slate-600" : "text-red-700"}`}>Country code and number, 10 to 15 digits. Active now: {activeNumber(settings)}</p>
        {valid && <a href={whatsappUrl(number, "Test message from the MA'WA MentorBase admin panel.")} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 py-1 font-semibold underline"><ExternalLink className="size-4" /> Test wa.me/{number}</a>}
        <div className="flex gap-2">
          <button type="submit" disabled={!valid} className={`${primary} flex-1 disabled:opacity-50`}>Save number</button>
          <button type="button" onClick={() => { setNumber(CLIENT_WHATSAPP_NUMBER); save({ whatsappOverride: "" }, "Reset to the default number."); }} className="rounded-lg border border-navy px-4 font-bold">Reset</button>
        </div>
      </form>

      <form className={`${card} space-y-4`} onSubmit={saveHeroImages}>
        <div>
          <h2 className="text-lg font-extrabold">Hero Slideshow Images</h2>
          <p className="mt-1 text-sm text-slate-600">Choose a JPG, PNG, or WebP image up to 15 MB for each slide. Images are optimized before upload.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {HERO_SLIDES.map((slide, imageIndex) => (
            <div key={slide.id} className="rounded-xl border border-slate-200 p-3">
              <p className="mb-2 text-sm font-bold">Slide {imageIndex + 1}</p>
              <img src={heroImages[imageIndex] ?? slide.image} alt={`Preview for slide ${imageIndex + 1}`} className="mb-3 aspect-video w-full rounded-lg object-cover" />
              <label htmlFor={`hero-image-${slide.id}`} className="mb-1 block text-sm font-semibold">Change image</label>
              <input
                id={`hero-image-${slide.id}`}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) => changeHeroImage(imageIndex, event)}
                className={inputClass}
              />
              <button
                type="button"
                onClick={() => {
                  setHeroImages((current) => current.map((image, index) => index === imageIndex ? slide.image : image));
                  setHeroStatus(`Slide ${imageIndex + 1} reset in the draft. Save slideshow images to apply it.`);
                }}
                disabled={heroImages[imageIndex] === slide.image}
                className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-bold transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RotateCcw className="size-4" /> Restore default
              </button>
            </div>
          ))}
        </div>
        <button type="submit" className={`${primary} inline-flex min-h-11 w-full items-center justify-center gap-2`}>
          <ImagePlus className="size-4" /> Save Slideshow Images
        </button>
        <p role="status" aria-live="polite" className="min-h-6 text-center font-semibold text-sage-dark">{heroStatus}</p>
      </form>

      <form className={`${card} space-y-4`} onSubmit={saveCourseFees}>
        <div>
          <h2 className="text-lg font-extrabold">Course Fees Structure</h2>
          <p className="mt-1 text-sm text-slate-600">Edit the published class duration and fee for each course.</p>
        </div>
        {COURSES.map(({ id, title }) => (
          <fieldset key={id} className="grid gap-3 rounded-xl border border-slate-200 p-3 sm:grid-cols-2">
            <legend className="px-1 font-bold">{title}</legend>
            <label htmlFor={`fee-duration-${id}`} className="block text-sm font-semibold">
              Class duration (minutes)
              <input
                id={`fee-duration-${id}`}
                type="number"
                min="1"
                max="240"
                step="1"
                required
                value={courseFees[id].durationMinutes}
                onChange={(event) => {
                  setCourseFees((current) => ({ ...current, [id]: { ...current[id], durationMinutes: Number(event.target.value) } }));
                  setFeesStatus("");
                }}
                className={`${inputClass} mt-1`}
              />
            </label>
            <label htmlFor={`fee-price-${id}`} className="block text-sm font-semibold">
              Fee (₹)
              <input
                id={`fee-price-${id}`}
                type="number"
                min="0"
                max="1000000"
                step="1"
                required
                value={courseFees[id].price}
                onChange={(event) => {
                  setCourseFees((current) => ({ ...current, [id]: { ...current[id], price: Number(event.target.value) } }));
                  setFeesStatus("");
                }}
                className={`${inputClass} mt-1`}
              />
            </label>
          </fieldset>
        ))}
        <button type="submit" className={`${primary} w-full`}>Save Course Fees</button>
        <p role="status" aria-live="polite" className="min-h-6 text-center font-semibold text-sage-dark">{feesStatus}</p>
      </form>

      <AdminReviewManager />

      <form className={`${card} space-y-4`} onSubmit={saveQuizQuestions}>
        <div>
          <h2 className="text-lg font-extrabold">Model Exam Questions</h2>
          <p className="mt-1 text-sm text-slate-600">Edit each question, its answer choices, correct answer, and explanation.</p>
        </div>
        {COURSES.map(({ id, title }) => (
          <details key={id} className="rounded-xl border border-slate-200">
            <summary className="cursor-pointer rounded-xl px-4 py-3 font-bold hover:bg-slate-50">
              {title}<span className="ml-2 text-sm font-medium text-slate-500">({quizQuestions[id].length} questions)</span>
            </summary>
            <div className="space-y-3 border-t border-slate-200 p-3">
              {quizQuestions[id].map((question, questionIndex) => (
                <details key={`${id}-${questionIndex}`} className="rounded-lg border border-slate-200">
                  <summary className="cursor-pointer px-3 py-3 font-semibold hover:bg-slate-50">
                    Question {questionIndex + 1}
                  </summary>
                  <div className="space-y-4 border-t border-slate-200 p-3">
                    <div className="flex justify-end">
                      <button
                        type="button"
                        disabled={quizQuestions[id].length <= 1}
                        onClick={() => removeQuestion(id, questionIndex)}
                        title={quizQuestions[id].length <= 1 ? "Each course must keep at least one question" : undefined}
                        className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-bold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Trash2 className="size-4" /> Remove question
                      </button>
                    </div>
                    <label className="block text-sm font-semibold">
                      Question
                      <textarea
                        required
                        maxLength={300}
                        rows={2}
                        value={question.prompt}
                        onChange={(event) => updateQuestion(id, questionIndex, { prompt: event.target.value })}
                        className={`${inputClass} mt-1`}
                      />
                    </label>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {question.options.map((option, optionIndex) => (
                        <label key={optionIndex} className="block text-sm font-semibold">
                          Option {String.fromCharCode(65 + optionIndex)}
                          <input
                            required
                            maxLength={160}
                            value={option}
                            onChange={(event) => updateQuestion(id, questionIndex, {
                              options: question.options.map((currentOption, index) =>
                                index === optionIndex ? event.target.value : currentOption),
                            })}
                            className={`${inputClass} mt-1`}
                          />
                        </label>
                      ))}
                    </div>
                    <label className="block text-sm font-semibold">
                      Correct answer
                      <select
                        value={question.correctIndex}
                        onChange={(event) => updateQuestion(id, questionIndex, { correctIndex: Number(event.target.value) })}
                        className={`${inputClass} mt-1`}
                      >
                        {question.options.map((option, optionIndex) => (
                          <option key={optionIndex} value={optionIndex}>
                            Option {String.fromCharCode(65 + optionIndex)}: {option || "(empty)"}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="block text-sm font-semibold">
                      Explanation
                      <textarea
                        required
                        maxLength={600}
                        rows={2}
                        value={question.explanation}
                        onChange={(event) => updateQuestion(id, questionIndex, { explanation: event.target.value })}
                        className={`${inputClass} mt-1`}
                      />
                    </label>
                  </div>
                </details>
              ))}
              <button
                type="button"
                onClick={() => addQuestion(id)}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-sage px-4 py-2 font-bold text-sage-dark transition hover:bg-sage/10"
              >
                <Plus className="size-4" /> Add question
              </button>
            </div>
          </details>
        ))}
        <button type="submit" className={`${primary} w-full`}>Save Model Exam Questions</button>
        <p role="status" aria-live="polite" className="min-h-6 text-center font-semibold text-sage-dark">{quizStatus}</p>
      </form>

      <p role="status" className="min-h-6 text-center font-semibold text-sage-dark">{status}</p>
    </div>
  );
}
