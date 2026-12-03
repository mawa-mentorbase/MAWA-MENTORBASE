"use client";

import { useState } from "react";
import { TEACHING_MEDIUMS, TEACHING_SUBJECTS } from "@/lib/courses";
import { activeNumber } from "@/lib/settings-store";
import { DEFAULT_PHONE_COUNTRY, internationalPhoneNumber, type PhoneCountryCode } from "@/lib/phone-countries";
import { isValidPhone, teacherMessage, whatsappUrl } from "@/lib/whatsapp";
import { Field, fieldProps, inputClass } from "./Field";
import { Modal } from "./Modal";
import { PhoneInput } from "./PhoneInput";
import { useSettings } from "./SettingsProvider";
import { SubmitButton } from "./SubmitButton";
import { requireAll, useForm } from "./useForm";

export function TeacherModal({ onClose }: { onClose: () => void }) {
  const { settings } = useSettings();
  const [whatsappCountry, setWhatsappCountry] = useState<PhoneCountryCode>(DEFAULT_PHONE_COUNTRY);
  const { values, errors, bind, setValue, submit } = useForm(
    { name: "", location: "", whatsapp: "", qualifications: "", experience: "", subject: "", medium: "" },
    (v) => {
      const found = requireAll(v, {
        name: "Enter your full name.", location: "Enter your place or district.", whatsapp: "Enter your WhatsApp number.",
        qualifications: "Enter your qualifications.",
        experience: "Enter your teaching experience, or write 'No prior experience'.",
        subject: "Choose a subject.", medium: "Choose a medium.",
      });
      if (!found.whatsapp && !isValidPhone(internationalPhoneNumber(whatsappCountry, v.whatsapp))) {
        found.whatsapp = "Enter a valid number (7 to 15 digits including country code).";
      }
      return found;
    },
    (v) => window.location.assign(whatsappUrl(activeNumber(settings), teacherMessage({
      ...v,
      whatsapp: internationalPhoneNumber(whatsappCountry, v.whatsapp),
    }))),
  );

  return (
    <Modal title="Teacher Application" subtitle="All fields are required." onClose={onClose}>
      <form noValidate onSubmit={submit} className="space-y-4">
        <Field name="name" label="Teacher's Full Name" error={errors.name}>
          <input {...fieldProps("name", errors.name)} {...bind("name")} autoComplete="name" maxLength={80} className={inputClass} />
        </Field>
        <Field name="location" label="Location (Place / District)" error={errors.location}>
          <input {...fieldProps("location", errors.location)} {...bind("location")} maxLength={120} className={inputClass} />
        </Field>
        <Field name="whatsapp" label="WhatsApp Number" error={errors.whatsapp}>
          <PhoneInput
            name="whatsapp"
            value={values.whatsapp}
            countryCode={whatsappCountry}
            onCountryChange={setWhatsappCountry}
            onValueChange={(value) => setValue("whatsapp", value)}
            error={errors.whatsapp}
          />
        </Field>
        <Field name="qualifications" label="Educational & Islamic Qualifications" error={errors.qualifications}>
          <textarea {...fieldProps("qualifications", errors.qualifications)} {...bind("qualifications")} rows={3} maxLength={500} placeholder="e.g. Fazil, Hudawi, Wafy, BA/MA, Tajweed Certification" className={inputClass} />
        </Field>
        <Field name="experience" label="Teaching Experience" error={errors.experience}>
          <textarea {...fieldProps("experience", errors.experience)} {...bind("experience")} rows={3} maxLength={500} placeholder="e.g. 2 years teaching Quran & Tajweed; online and in person" className={inputClass} />
        </Field>
        <Field name="subject" label="Preferred Teaching Subject" error={errors.subject}>
          <select {...fieldProps("subject", errors.subject)} {...bind("subject")} className={inputClass}>
            <option value="">Select a subject</option>
            {TEACHING_SUBJECTS.map((s) => <option key={s}>{s}</option>)}
          </select>
        </Field>
        <Field name="medium" label="Medium of Instruction" error={errors.medium}>
          <select {...fieldProps("medium", errors.medium)} {...bind("medium")} className={inputClass}>
            <option value="">Select a medium</option>
            {TEACHING_MEDIUMS.map((m) => <option key={m}>{m}</option>)}
          </select>
        </Field>
        <SubmitButton />
        <p className="text-xs leading-relaxed text-slate-600">Your details are pre-filled in WhatsApp and sent only if you choose to send the message. Read our <a href="/privacy" target="_blank" rel="noopener noreferrer" className="font-semibold underline">Privacy Notice</a>.</p>
      </form>
    </Modal>
  );
}
