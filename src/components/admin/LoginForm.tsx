"use client";

import { useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { login } from "@/server/actions/auth";

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="mt-6 h-12 w-full rounded-xl bg-ad-bright font-heading font-semibold text-white hover:brightness-110 disabled:opacity-60">
      {pending ? "Signing in…" : "Sign in"}
    </button>
  );
}

export function LoginForm({ next, askEmail }: { next: string; askEmail: boolean }) {
  const [state, action] = useFormState(login, undefined);
  const [show, setShow] = useState(false);
  const [hint, setHint] = useState(false);
  const input = "h-12 w-full rounded-xl border border-ad-border bg-ad-panel2 px-4 text-[15px] text-ad-text placeholder:text-ad-muted focus:border-ad-accent focus:outline-none focus:ring-2 focus:ring-ad-accent/25";

  return (
    <form action={action} className="mt-6">
      <input type="hidden" name="next" value={next} />
      {askEmail ? (
        <div className="mb-4">
          <label htmlFor="email" className="mb-1.5 block text-sm font-semibold text-ad-text">
            Email
          </label>
          <input id="email" name="email" type="email" required autoComplete="username" autoFocus placeholder="you@example.com" className={input} />
        </div>
      ) : null}
      <div className="mb-1 flex items-center justify-between">
        <label htmlFor="password" className="text-sm font-semibold text-ad-text">
          Password
        </label>
        <button type="button" onClick={() => setHint((v) => !v)} className="text-sm text-ad-accent hover:underline">
          Forgot your password?
        </button>
      </div>
      <div className="relative">
        <input id="password" name="password" type={show ? "text" : "password"} required autoComplete="current-password" autoFocus={!askEmail} className={`${input} pr-12`} />
        <button
          type="button"
          onClick={() => setShow((v) => !v)}
          aria-label={show ? "Hide password" : "Show password"}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-ad-muted hover:text-ad-text"
        >
          {show ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 4.2A10.9 10.9 0 0 1 12 4c6 0 10 8 10 8a18 18 0 0 1-3.2 4.2M6.6 6.6A18 18 0 0 0 2 12s4 8 10 8a10.4 10.4 0 0 0 4-.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M2 12s4-8 10-8 10 8 10 8-4 8-10 8-10-8-10-8Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.8" />
            </svg>
          )}
        </button>
      </div>
      {hint ? (
        <p className="mt-2 rounded-lg bg-ad-panel2 p-3 text-xs text-ad-muted">
          The password is set in the site&apos;s environment variables (<code className="font-mono text-ad-text">ADMIN_PASSWORD</code>) — in <code className="font-mono text-ad-text">.env.local</code> on the computer, or in
          the host&apos;s settings. Ask whoever set up the site to change it.
        </p>
      ) : null}
      {state?.error ? (
        <p role="alert" className="mt-3 text-sm font-medium text-red-400">
          {state.error}
        </p>
      ) : null}
      <Submit />
    </form>
  );
}
