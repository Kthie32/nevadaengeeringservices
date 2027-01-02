"use client";

import { useEffect, useRef, useState } from "react";
import { useFormState } from "react-dom";
import { submitForm, type FormState } from "@/server/actions/public-forms";
import { Field, Honeypot, SubmitButton, SuccessPanel, fieldAria } from "@/components/forms/FormBits";
import type { FormConfig, FormField } from "@/content/forms";
import { FORM_ATTACHMENTS_MAX } from "@/lib/uploads";

/**
 * Renders any form built in Admin → Website → Forms (fields, labels, required, help text, width,
 * options, button text, success message). Validated in the browser for speed and again on the
 * server (submitForm) for safety. Submissions appear in Admin → Messages.
 */

const PHONE_RE = /^\+?[0-9 ()-]{9,20}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const hasOptions = (t: string) => ["dropdown", "chooseOne", "chooseSeveral", "select", "radio"].includes(t);

function clientValidate(form: FormConfig, fd: FormData) {
  const e: Record<string, string> = {};
  for (const f of form.fields) {
    const v = f.type === "chooseSeveral" ? fd.getAll(f.name).join(", ") : f.type === "file" ? "" : String(fd.get(f.name) ?? "").trim();
    if (f.type === "tickBox") {
      if (f.required && !fd.get(f.name)) e[f.name] = "Please tick this box to continue.";
      continue;
    }
    if (f.required && !v && f.type !== "file") e[f.name] = `Please fill in “${f.label}”.`;
    else if (v && f.type === "email" && !EMAIL_RE.test(v)) e[f.name] = "Please enter a valid email address.";
    else if (v && f.type === "phone" && !PHONE_RE.test(v)) e[f.name] = "Please enter a valid phone number.";
  }
  // Attachments go through the server (Vercel limit ~4.5 MB) — stop oversized ones before sending.
  const fileFields = form.fields.filter((f) => f.type === "file");
  const total = fileFields.flatMap((f) => fd.getAll(f.name)).reduce((n, x) => n + (x instanceof File ? x.size : 0), 0);
  if (fileFields.length && total > FORM_ATTACHMENTS_MAX) e[fileFields[0].name] = "Attachments must be 4 MB or less in total. For larger files, send them to us by WhatsApp or email.";
  const one = form.requireOneOf ?? [];
  if (one.length && one.every((n) => !String(fd.get(n) ?? "").trim())) {
    const labels = one.map((n) => form.fields.find((f) => f.name === n)?.label ?? n);
    e[one[0]] = e[one[0]] ?? `Please give ${labels.join(" or ")}.`;
  }
  return e;
}

function Input({ f, error }: { f: FormField; error?: string }) {
  const a = fieldAria(f.name, error, f.help);
  const req = f.required ? { required: true } : {};
  switch (f.type) {
    case "longText":
      return <textarea {...a} {...req} rows={4} placeholder={f.placeholder ?? ""} maxLength={5000} className="field-input" />;
    case "email":
      return <input {...a} {...req} type="email" autoComplete="email" placeholder={f.placeholder || "you@example.com"} maxLength={200} className="field-input" />;
    case "phone":
      return <input {...a} {...req} type="tel" autoComplete="tel" inputMode="tel" placeholder={f.placeholder || "+256 700 000 000"} maxLength={30} className="field-input" />;
    case "number":
    case "budget":
      return <input {...a} {...req} type="text" inputMode="numeric" placeholder={f.placeholder ?? ""} maxLength={40} className="field-input" />;
    case "date":
      return <input {...a} {...req} type="date" className="field-input" />;
    case "dropdown":
    case "select":
      return (
        <select {...a} {...req} defaultValue="" className="field-input">
          <option value="" disabled>
            {f.placeholder || "Choose…"}
          </option>
          {(f.options ?? []).map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      );
    case "chooseOne":
    case "radio":
    case "chooseSeveral":
      return (
        <div role="group" aria-labelledby={`${f.name}-legend`} className="flex flex-wrap gap-x-6 gap-y-2 pt-1">
          {(f.options ?? []).map((o) => (
            <label key={o} className="inline-flex items-center gap-2 text-ink">
              <input type={f.type === "chooseSeveral" ? "checkbox" : "radio"} name={f.name} value={o} className="h-4 w-4 accent-[rgb(var(--c-accent))]" />
              {o}
            </label>
          ))}
        </div>
      );
    case "tickBox":
      return (
        <label className="inline-flex items-start gap-2 text-ink">
          <input id={f.name} name={f.name} type="checkbox" value="yes" className="mt-1 h-4 w-4 accent-[rgb(var(--c-accent))]" />
          <span>{f.help || f.label}</span>
        </label>
      );
    case "file":
      return <input {...a} type="file" accept="image/jpeg,image/png,image/webp,application/pdf" multiple className="block w-full text-sm text-ink-muted file:mr-3 file:rounded-full file:border-0 file:bg-royal-tint file:px-4 file:py-2 file:font-semibold file:text-royal" />;
    default:
      return <input {...a} {...req} type="text" placeholder={f.placeholder ?? ""} maxLength={300} className="field-input" />;
  }
}

export function CmsForm({ form, compact = false }: { form: FormConfig; compact?: boolean }) {
  const [state, formAction] = useFormState<FormState, FormData>(submitForm, { status: "idle" });
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});
  const ref = useRef<HTMLFormElement>(null);
  const errors = { ...(state.fieldErrors ?? {}), ...clientErrors };

  useEffect(() => {
    if (state.status === "error" && state.fieldErrors) {
      setClientErrors({});
      ref.current?.querySelector<HTMLElement>(`[name="${Object.keys(state.fieldErrors)[0]}"]`)?.focus();
    }
  }, [state]);

  if (state.status === "success") return <SuccessPanel title="Thank you" message={state.message} />;

  // Group consecutive half-width fields into two-column rows.
  const rows: FormField[][] = [];
  for (const f of form.fields) {
    const last = rows[rows.length - 1];
    if (f.width === "half" && last && last.length === 1 && last[0].width === "half") last.push(f);
    else rows.push([f]);
  }

  return (
    <form
      ref={ref}
      action={formAction}
      noValidate
      encType="multipart/form-data"
      className={`relative grid ${compact ? "contact-compact gap-3.5" : "gap-5"}`}
      onSubmit={(e) => {
        const errs = clientValidate(form, new FormData(e.currentTarget));
        setClientErrors(errs);
        if (Object.keys(errs).length) {
          e.preventDefault();
          e.currentTarget.querySelector<HTMLElement>(`[name="${Object.keys(errs)[0]}"]`)?.focus();
        }
      }}
    >
      <input type="hidden" name="__form" value={form.key} />
      <Honeypot />
      {state.status === "error" && state.message ? (
        <p role="alert" className="rounded-btn border border-red-700/30 bg-red-50 p-4 text-sm font-medium text-red-800">
          {state.message}
        </p>
      ) : null}
      {rows.map((row, i) => (
        <div key={i} className={`grid ${compact ? "gap-3.5" : "gap-5"} ${row.length === 2 ? "sm:grid-cols-2" : ""}`}>
          {row.map((f) =>
            f.type === "tickBox" ? (
              <div key={f.id}>
                <Input f={f} error={errors[f.name]} />
                {errors[f.name] ? <p className="field-error">{errors[f.name]}</p> : null}
              </div>
            ) : hasOptions(f.type) && f.type !== "dropdown" && f.type !== "select" ? (
              <fieldset key={f.id}>
                <legend id={`${f.name}-legend`} className="field-label">
                  {f.label}
                  {f.required ? <span className="text-red-700"> *</span> : <span className="font-normal text-ink-muted"> (optional)</span>}
                </legend>
                <Input f={f} error={errors[f.name]} />
                {errors[f.name] ? <p className="field-error">{errors[f.name]}</p> : null}
              </fieldset>
            ) : (
              <Field key={f.id} id={f.name} label={f.label} required={f.required} error={errors[f.name]} hint={f.help || undefined}>
                <Input f={f} error={errors[f.name]} />
              </Field>
            ),
          )}
        </div>
      ))}
      <div>
        <SubmitButton>{form.submitLabel || "Send"}</SubmitButton>
      </div>
    </form>
  );
}
