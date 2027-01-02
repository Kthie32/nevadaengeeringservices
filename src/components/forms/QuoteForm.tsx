"use client";

import { useEffect, useRef, useState } from "react";
import { useFormState } from "react-dom";
import Link from "next/link";
import { FORM_ATTACHMENTS_MAX } from "@/lib/uploads";
import { submitQuote, type FormState } from "@/server/actions/public-forms";
import { Field, Honeypot, SubmitButton, SuccessPanel, fieldAria } from "@/components/forms/FormBits";

type Option = { value: string; label: string };

// Vercel rejects requests over 4.5 MB, so attachments are limited to 4 MB in total (checked here first).
const MAX_BYTES = FORM_ATTACHMENTS_MAX;
const ACCEPT = "image/jpeg,image/png,image/webp,image/heic,application/pdf";
const PHONE_RE = /^\+?[0-9 ()-]{9,20}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(fd: FormData): Record<string, string> {
  const v = (k: string) => String(fd.get(k) ?? "").trim();
  const e: Record<string, string> = {};
  if (v("name").length < 2) e.name = "Please enter your name.";
  if (!PHONE_RE.test(v("phone"))) e.phone = "Please enter a valid phone number, e.g. +256 700 000 000.";
  if (v("email") && !EMAIL_RE.test(v("email"))) e.email = "Please enter a valid email address.";
  if (v("preferred") === "Email" && !v("email")) e.email = "Please add your email so we can reply by email.";
  if (!v("subject")) e.subject = "Please choose a service or product.";
  if (v("location").length < 2) e.location = "Please tell us where the work or delivery is.";
  if (v("description").length < 10) e.description = "Please describe your project in a few words (at least 10 characters).";
  const files = fd.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  if (files.reduce((n, f) => n + f.size, 0) > MAX_BYTES) e.files = "Attachments must be 4 MB or less in total. For larger files, send them to us by WhatsApp or email.";
  else if (files.some((f) => !ACCEPT.split(",").includes(f.type))) e.files = "Please upload photos (JPG, PNG, WebP, HEIC) or PDF drawings only.";
  return e;
}

export function QuoteForm({
  serviceOptions,
  productOptions,
  defaultSubject,
}: {
  serviceOptions: Option[];
  productOptions: Option[];
  defaultSubject: string;
}) {
  const [state, formAction] = useFormState<FormState, FormData>(submitQuote, { status: "idle" });
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLDivElement>(null);

  const errors = { ...(state.fieldErrors ?? {}), ...clientErrors };

  useEffect(() => {
    if (state.status === "success") successRef.current?.querySelector<HTMLElement>("[role=status]")?.focus();
    if (state.status === "error" && state.fieldErrors) {
      setClientErrors({});
      const first = Object.keys(state.fieldErrors)[0];
      formRef.current?.querySelector<HTMLElement>(`#${first}`)?.focus();
    }
  }, [state]);

  if (state.status === "success") {
    return (
      <div ref={successRef}>
        <SuccessPanel title="Quote request received" message={state.message}>
          <Link href="/" className="mt-6 inline-flex font-semibold text-navy underline">
            Back to home
          </Link>
        </SuccessPanel>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      action={formAction}
      noValidate
      className="relative grid gap-6"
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

      <div className="grid gap-6 sm:grid-cols-2">
        <Field id="name" label="Full name" required error={errors.name}>
          <input {...fieldAria("name", errors.name)} type="text" autoComplete="name" required className="field-input" />
        </Field>
        <Field id="company" label="Company">
          <input {...fieldAria("company")} type="text" autoComplete="organization" className="field-input" />
        </Field>
        <Field id="phone" label="Phone" required error={errors.phone}>
          <input {...fieldAria("phone", errors.phone)} type="tel" autoComplete="tel" inputMode="tel" placeholder="+256 700 000 000" required className="field-input" />
        </Field>
        <Field id="email" label="Email" error={errors.email}>
          <input {...fieldAria("email", errors.email)} type="email" autoComplete="email" className="field-input" />
        </Field>
      </div>

      <Field id="subject" label="Service or product" required error={errors.subject}>
        <select {...fieldAria("subject", errors.subject)} defaultValue={defaultSubject} required className="field-input">
          <option value="">Select a service or product…</option>
          <optgroup label="Services">
            {serviceOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </optgroup>
          <optgroup label="Products">
            {productOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </optgroup>
          <option value="other">Other / not sure</option>
        </select>
      </Field>

      <Field id="location" label="Project or delivery location" required error={errors.location} hint="Town or district, e.g. Mukono, Kampala, Jinja.">
        <input {...fieldAria("location", errors.location, "Town or district, e.g. Mukono, Kampala, Jinja.")} type="text" autoComplete="address-level2" required className="field-input" />
      </Field>

      <Field id="description" label="Project description" required error={errors.description} hint="What do you need? Include quantities, sizes, equipment models or deadlines if known.">
        <textarea
          {...fieldAria("description", errors.description, "What do you need? Include quantities, sizes, equipment models or deadlines if known.")}
          rows={6}
          required
          className="field-input"
        />
      </Field>

      <fieldset>
        <legend className="field-label">Preferred contact method</legend>
        <div className="flex flex-wrap gap-3">
          {["Call", "WhatsApp", "Email"].map((m, i) => (
            <label key={m} className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-full border border-transparent bg-[#EFF3FA] px-5 has-[:checked]:border-royal-bright has-[:checked]:bg-white">
              <input type="radio" name="preferred" value={m} defaultChecked={i === 0} className="h-4 w-4 accent-navy" />
              {m}
            </label>
          ))}
        </div>
      </fieldset>

      <Field id="files" label="Photos or drawings" error={errors.files} hint="JPG, PNG, WebP, HEIC or PDF — up to 4 MB in total.">
        <input
          {...fieldAria("files", errors.files, "JPG, PNG, WebP, HEIC or PDF — up to 4 MB in total.")}
          type="file"
          multiple
          accept={ACCEPT}
          className="block w-full text-sm text-ink-muted file:mr-4 file:h-12 file:cursor-pointer file:rounded-full file:border-0 file:bg-royal-bright file:px-6 file:font-semibold file:text-white"
        />
      </Field>

      <div>
        <SubmitButton>Send Quote Request</SubmitButton>
      </div>
    </form>
  );
}
