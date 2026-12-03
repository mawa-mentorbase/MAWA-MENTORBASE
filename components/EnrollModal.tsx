"use client";

import { useState } from "react";
import { COURSES, MEDIUMS } from "@/lib/courses";
import { activeNumber } from "@/lib/settings-store";
import { DEFAULT_PHONE_COUNTRY, internationalPhoneNumber, type PhoneCountryCode } from "@/lib/phone-countries";
import { isValidPhone, studentMessage, whatsappUrl } from "@/lib/whatsapp";
import { Field, fieldProps, inputClass } from "./Field";
import { Modal } from "./Modal";
import { PhoneInput } from "./PhoneInput";
import { useSettings } from "./SettingsProvider";
import { SubmitButton } from "./SubmitButton";
import { requireAll, useForm } from "./useForm";

export function EnrollModal({ course, onClose }: { course: string; onClose: () => void }) {
  const { settings } = useSettings();
  const [samePhone, setSamePhone] = useState(false);
  const [phoneCountry, setPhoneCountry] = useState<PhoneCountryCode>(DEFAULT_PHONE_COUNTRY);
  const [whatsappCountry, setWhatsappCountry] = useState<PhoneCountryCode>(DEFAULT_PHONE_COUNTRY);

  const { values, errors, bind, setValue, submit } = useForm(
    { course, medium: "", name: "", age: "", grade: "", phone: "", whatsapp: "", location: "" },
    (v) => {
      const data = samePhone ? { ...v, whatsapp: v.phone } : v;
      const found = requireAll(data, {
        course: "Choose a course.", medium: "Choose a medium.", name: "Enter the student's full name.",
        age: "Enter the student's age.", grade: "Enter the student's grade.", phone: "Enter a phone number.",
        whatsapp: "Enter a WhatsApp number.", location: "Enter your location.",
      });
      for (const key of ["phone", "whatsapp"] as const) {
        const country = key === "phone" || samePhone ? phoneCountry : whatsappCountry;
        if (!found[key] && !isValidPhone(internationalPhoneNumber(country, data[key]))) {
          found[key] = "Enter a valid number (7 to 15 digits including country code).";
        }
      }
      if (samePhone) delete found.whatsapp;
      return found;
    },
    (v) => {
      const message = studentMessage({
        ...v,
        phone: internationalPhoneNumber(phoneCountry, v.phone),
        whatsapp: samePhone
          ? internationalPhoneNumber(phoneCountry, v.phone)
          : internationalPhoneNumber(whatsappCountry, v.whatsapp),
      });
      // Same-tab navigation is not caught by mobile pop-up blockers.
      window.location.assign(whatsappUrl(activeNumber(settings), message));
    },
  );

  return (
    <Modal title="Student Enrollment" subtitle="All fields are required." onClose={onClose}>
      <form noValidate onSubmit={submit} className="space-y-4">
        <Field name="course" label="Selected Course" error={errors.course}>
          <select {...fieldProps("course", errors.course)} {...bind("course")} className={inputClass}>
            {COURSES.map((c) => <option key={c.id}>{c.title}</option>)}
          </select>
        </Field>
        <Field name="medium" label="Preferred Medium" error={errors.medium}>
          <select {...fieldProps("medium", errors.medium)} {...bind("medium")} className={`${inputClass} ${values.medium ? "text-navy" : "!text-slate-400/80"}`}>
            <option value="" disabled hidden>Select a medium</option>
            {MEDIUMS.map((m) => <option key={m} value={m} className="text-navy">{m} Medium</option>)}
          </select>
        </Field>
        <Field name="name" label="Student's Full Name" error={errors.name}>
          <input {...fieldProps("name", errors.name)} {...bind("name")} autoComplete="name" maxLength={80} className={inputClass} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field name="age" label="Age" error={errors.age}>
            <input {...fieldProps("age", errors.age)} {...bind("age")} placeholder="e.g. 10 years" maxLength={25} className={inputClass} />
          </Field>
          <Field name="grade" label="Grade" error={errors.grade}>
            <input {...fieldProps("grade", errors.grade)} {...bind("grade")} placeholder="e.g. Grade 5" maxLength={25} className={inputClass} />
          </Field>
        </div>
        <Field name="phone" label="Phone Number" error={errors.phone}>
          <PhoneInput
            name="phone"
            value={values.phone}
            countryCode={phoneCountry}
            onCountryChange={setPhoneCountry}
            onValueChange={(value) => setValue("phone", value)}
            error={errors.phone}
          />
        </Field>
        <div>
          <Field name="whatsapp" label="WhatsApp Number" error={errors.whatsapp}>
            <PhoneInput
              name="whatsapp"
              value={samePhone ? values.phone : values.whatsapp}
              countryCode={samePhone ? phoneCountry : whatsappCountry}
              onCountryChange={setWhatsappCountry}
              onValueChange={(value) => setValue("whatsapp", value)}
              error={errors.whatsapp}
              disabled={samePhone}
            />
          </Field>
          <label className="mt-1 flex min-h-11 items-center gap-2 text-sm">
            <input type="checkbox" checked={samePhone} onChange={(e) => setSamePhone(e.target.checked)} className="size-5 accent-sage-dark" />
            Same as Phone Number
          </label>
        </div>
        <Field name="location" label="Location (City / District / Country)" error={errors.location}>
          <input {...fieldProps("location", errors.location)} {...bind("location")} maxLength={120} className={inputClass} />
        </Field>
        <SubmitButton />
        <p className="text-xs leading-relaxed text-slate-600">Your details are pre-filled in WhatsApp and sent only if you choose to send the message. Read our <a href="/privacy" target="_blank" rel="noopener noreferrer" className="font-semibold underline">Privacy Notice</a>.</p>
      </form>
    </Modal>
  );
}
