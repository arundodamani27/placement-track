
"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import AuthShell from "@/components/AuthShell";
import { Alert } from "@/components/ui";
import { button, hint, input, label } from "@/components/ui/styles";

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

  const inputClass = input;

  return (
    <AuthShell
      title="Create your account"
      description="Join the SJEC placement community. You'll need your official college email."
      footer={
        <>
          Already registered?{" "}
          <Link href="/login" className="font-semibold text-primary hover:underline">
            Sign in
          </Link>
        </>
      }
    >
        {message ? (
          <div
            role="status"
            className="rounded-xl border border-success/25 bg-success/10 p-5"
          >
            <div className="flex size-10 items-center justify-center rounded-full bg-success/15 text-success">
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
          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <label
                htmlFor="name"
                className={label}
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
                className={label}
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

              <p className={hint}>
                Use your official college email address.
              </p>
            </div>

            <div>
              <label
                htmlFor="password"
                className={label}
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
                className={label}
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

            {error && <Alert>{error}</Alert>}

            <button
              type="submit"
              disabled={loading}
              className={`${button("primary", "lg")} w-full`}
            >
              {loading ? "Creating account..." : "Create student account"}
            </button>
          </form>
        )}
    </AuthShell>
  );
}
