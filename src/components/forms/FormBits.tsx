"use client";

import { useFormStatus } from "react-dom";
import type { ReactNode } from "react";
import { Icon } from "@/components/shared/Icon";

export function Field({
  id,
  label,
  required,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
        {required ? (
          <>
            <span aria-hidden="true" className="text-red-700">
              {" "}
              *
            </span>
            <span className="sr-only"> (required)</span>
          </>
        ) : (
          <span className="font-normal text-ink-muted"> (optional)</span>
        )}
      </label>
      {children}
      {hint && !error ? (
        <p id={`${id}-hint`} className="mt-1 text-sm text-ink-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="field-error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** aria props for an input given its error/hint state. */
export function fieldAria(id: string, error?: string, hint?: string) {
  return {
    id,
    name: id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : hint ? `${id}-hint` : undefined,
  } as const;
}

export function SubmitButton({ children }: { children: ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-accent px-6 font-heading font-semibold text-on-accent shadow-[0_10px_22px_rgb(var(--c-royal-bright)/0.35)] transition-colors hover:bg-accent-hover disabled:cursor-wait disabled:opacity-70"
    >
      {pending ? "Sending…" : children}
    </button>
  );
}

export function SuccessPanel({ title, message, children }: { title: string; message?: string; children?: ReactNode }) {
  return (
    <div role="status" className="rounded-card border border-green-700/30 bg-green-50 p-6 lg:p-10" tabIndex={-1}>
      <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-green-700 text-white">
        <Icon name="check" size={18} />
      </span>
      <h2 className="heading-sub mt-4 text-royal-ink">{title}</h2>
      {message ? <p className="mt-2 text-ink">{message}</p> : null}
      {children}
    </div>
  );
}

/** Hidden honeypot field to deter spam bots. */
export function Honeypot() {
  return (
    <div aria-hidden="true" className="absolute left-[-9999px] h-px w-px overflow-hidden">
      {/* Deliberately not named like a real field (e.g. "website"), or browser autofill fills it and real messages get dropped as spam. */}
      <label htmlFor="nes_hp_x7">Do not fill this in</label>
      <input id="nes_hp_x7" name="nes_hp_x7" type="text" tabIndex={-1} autoComplete="new-password" data-lpignore="true" data-1p-ignore defaultValue="" />
    </div>
  );
}
