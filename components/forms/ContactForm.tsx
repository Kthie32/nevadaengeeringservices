"use client";

import { useEffect, useRef, useState } from "react";
import { useFormState } from "react-dom";
import { submitContact, type FormState } from "@/app/actions";
import { Field, Honeypot, SubmitButton, SuccessPanel, fieldAria } from "@/components/forms/FormBits";

const PHONE_RE = /^\+?[0-9 ()-]{9,20}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(fd: FormData) {
  const v = (k: string) => String(fd.get(k) ?? "").trim();
  const e: Record<string, string> = {};
  if (v("name").length < 2) e.name = "Please enter your name.";
  if (!v("email") && !v("phone")) e.email = "Please give an email address or a phone number.";
  if (v("email") && !EMAIL_RE.test(v("email"))) e.email = "Please enter a valid email address.";
  if (v("phone") && !PHONE_RE.test(v("phone"))) e.phone = "Please enter a valid phone number.";
  if (v("message").length < 10) e.message = "Please write a short message (at least 10 characters).";
  return e;
}

export function ContactForm() {
  const [state, formAction] = useFormState<FormState, FormData>(submitContact, { status: "idle" });
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});
  const formRef = useRef<HTMLFormElement>(null);
  const errors = { ...(state.fieldErrors ?? {}), ...clientErrors };

  useEffect(() => {
    if (state.status === "error" && state.fieldErrors) {
      setClientErrors({});
      formRef.current?.querySelector<HTMLElement>(`#${Object.keys(state.fieldErrors)[0]}`)?.focus();
    }
  }, [state]);

  if (state.status === "success") return <SuccessPanel title="Message sent" message={state.message} />;

  return (
    <form
      ref={formRef}
      action={formAction}
      noValidate
      className="relative grid gap-5"
      onSubmit={(e) => {
        const errs = validate(new FormData(e.currentTarget));
        setClientErrors(errs);
        if (Object.keys(errs).length) {
          e.preventDefault();
          e.currentTarget.querySelector<HTMLElement>(`#${Object.keys(errs)[0]}`)?.focus();
        }
      }}
    >
      <Honeypot />
      {state.status === "error" && state.message ? (
        <p role="alert" className="rounded-btn border border-red-700/30 bg-red-50 p-4 text-sm font-medium text-red-800">
          {state.message}
        </p>
      ) : null}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="name" label="Name" required error={errors.name}>
          <input {...fieldAria("name", errors.name)} type="text" autoComplete="name" placeholder="Your name" required className="field-input" />
        </Field>
        <Field id="company" label="Company">
          <input {...fieldAria("company")} type="text" autoComplete="organization" placeholder="Company" className="field-input" />
        </Field>
        <Field id="phone" label="Phone" error={errors.phone}>
          <input {...fieldAria("phone", errors.phone)} type="tel" autoComplete="tel" inputMode="tel" placeholder="+256 700 000 000" className="field-input" />
        </Field>
        <Field id="email" label="Email" error={errors.email} hint="Email or phone is required.">
          <input {...fieldAria("email", errors.email, "Email or phone is required.")} type="email" autoComplete="email" placeholder="you@example.com" className="field-input" />
        </Field>
      </div>
      <Field id="subject" label="Subject">
        <input {...fieldAria("subject")} type="text" placeholder="What is it about?" className="field-input" />
      </Field>
      <Field id="message" label="Message" required error={errors.message}>
        <textarea {...fieldAria("message", errors.message)} rows={5} placeholder="Your message" required className="field-input" />
      </Field>
      <div>
        <SubmitButton>Send</SubmitButton>
      </div>
    </form>
  );
}
