
"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");

    const normalizedEmail = email.trim().toLowerCase();

    if (!name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (!normalizedEmail.endsWith("@sjec.ac.in")) {
      setError("Please use your official @sjec.ac.in college email.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();

      const { error: signUpError } = await supabase.auth.signUp({
        email: normalizedEmail,
        password,
        options: {
          data: { full_name: name.trim() },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (signUpError) {
        setError(signUpError.message);
      } else {
        setMessage(
          "Registration submitted! Check your college email for the verification link."
        );
      }
    } catch {
      setError("Unable to register right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15";

  return (
    <main className="flex min-h-[75vh] items-center justify-center bg-background px-4 py-12">
      <section className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-card sm:p-8">

        {/* Branding */}
        <div className="flex size-11 items-center justify-center rounded-xl bg-primary text-sm font-bold text-white">
          PT
        </div>

        <p className="mt-6 text-sm font-semibold text-primary">
          PlacementTrack
        </p>

        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
          Create your account
        </h1>

        <p className="mt-2 text-sm leading-6 text-muted">
          Join the SJEC placement community and learn from shared recruitment
          experiences.
        </p>

        {message ? (
          <div
            role="status"
            className="mt-7 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-5"
          >
            <div className="flex size-10 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="size-5"
                aria-hidden="true"
              >
                <path d="m5 12 4 4L19 6" />
              </svg>
            </div>

            <h2 className="mt-4 font-semibold text-foreground">
              Check your college email
            </h2>

            <p className="mt-2 text-sm leading-6 text-muted">
              {message}
            </p>

            <p className="mt-3 break-all text-sm font-semibold text-foreground">
              {email.trim().toLowerCase()}
            </p>

            <p className="mt-3 text-xs leading-5 text-muted">
              Open the verification link sent by Supabase to activate your
              student account. Check your spam folder if you cannot find it.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-8 space-y-5">

            <div>
              <label
                htmlFor="name"
                className="mb-2 block text-sm font-semibold text-foreground"
              >
                Full name
              </label>

              <input
                id="name"
                autoComplete="name"
                required
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputClass}
                placeholder="Enter your full name"
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-foreground"
              >
                SJEC email
              </label>

              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
                placeholder="you@sjec.ac.in"
              />

              <p className="mt-2 text-xs text-muted">
                Use your official college email address.
              </p>
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold text-foreground"
              >
                Password
              </label>

              <input
                id="password"
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputClass}
                placeholder="At least 8 characters"
              />
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-2 block text-sm font-semibold text-foreground"
              >
                Confirm password
              </label>

              <input
                id="confirmPassword"
                type="password"
                autoComplete="new-password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={inputClass}
                placeholder="Enter your password again"
              />
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm leading-6 text-red-600 dark:text-red-400"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-primary px-4 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating account..." : "Create student account"}
            </button>
          </form>
        )}

        <p className="mt-7 text-center text-sm text-muted">
          Already registered?{" "}
          <Link
            href="/login"
            className="font-semibold text-primary hover:underline"
          >
            Log in
          </Link>
        </p>

        <div className="mt-7 border-t border-border pt-5">
          <p className="text-center text-xs leading-6 text-muted">
            <span className="font-semibold text-foreground">
              SJEC students only.
            </span>{" "}
            Email verification is required before accessing PlacementTrack.
          </p>
        </div>
      </section>
    </main>
  );
}
