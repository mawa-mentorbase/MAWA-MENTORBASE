"use client";

import { useState } from "react";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";
import { Quiz } from "./Quiz";
import { TeacherModal } from "./TeacherModal";
import { useSettings } from "./SettingsProvider";

export function ModelExamPage() {
  const { settings, ready } = useSettings();
  const [teacherOpen, setTeacherOpen] = useState(false);
  const showHiring = ready && settings.hiringOpen;

  return (
    <>
      <Navbar showHiring={showHiring} onHiring={() => setTeacherOpen(true)} />
      <main>
        <Quiz />
      </main>
      <Footer />
      {showHiring && teacherOpen && <TeacherModal onClose={() => setTeacherOpen(false)} />}
    </>
  );
}
