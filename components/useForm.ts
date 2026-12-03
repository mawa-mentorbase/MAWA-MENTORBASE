"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";

type Errors<T> = Partial<Record<keyof T, string>>;

export function useForm<T extends Record<string, string>>(
  initial: T,
  validate: (values: T) => Errors<T>,
  onValid: (values: T) => void,
) {
  const [values, setValues] = useState<T>(initial);
  const [errors, setErrors] = useState<Errors<T>>({});

  const set = (name: keyof T, value: string) => {
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((e) => ({ ...e, [name]: undefined }));
  };

  const bind = (name: keyof T & string) => ({
    value: values[name],
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => set(name, e.target.value),
  });

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validate(values);
    setErrors(found);
    const first = Object.keys(values).find((key) => found[key]);
    if (first) {
      event.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    onValid(values);
  };

  return { values, errors, bind, setValue: set, submit };
}

export function requireAll<T extends Record<string, string>>(values: T, messages: Record<keyof T, string>) {
  const errors: Errors<T> = {};
  for (const key of Object.keys(messages) as (keyof T)[]) {
    if (!values[key].trim()) errors[key] = messages[key];
  }
  return errors;
}
