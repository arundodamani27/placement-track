
"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail.endsWith("@sjec.ac.in")) {
      setError("Please use your official @sjec.ac.in college email.");
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();

      const { data, error: loginError } =
        await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });

      if (loginError) {
        if (loginError.code === "email_not_confirmed") {
          setError(
            "Your email is not verified yet. Please check your SJEC inbox and confirm your email."
          );
        } else {
          setError("Invalid email or password. Please try again.");
        }
        return;
      }

      if (
        !data.user?.email_confirmed_at ||
        !data.user.email?.toLowerCase().endsWith("@sjec.ac.in")
      ) {
        await supabase.auth.signOut();
        setError("Please verify your official SJEC email before logging in.");
        return;
      }

      router.replace("/");
      router.refresh();
    } catch {
      setError("Unable to log in right now. Please try again.");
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
          Welcome back
        </h1>

        <p className="mt-2 text-sm leading-6 text-muted">
          Log in using your verified SJEC college email to access placement
          information.
        </p>

        {/* Login form */}
        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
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
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
              placeholder="Enter your password"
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
            {loading ? "Logging in..." : "Log in"}
          </button>
        </form>

        {/* Registration link */}
        <p className="mt-7 text-center text-sm text-muted">
          New to PlacementTrack?{" "}
          <Link
            href="/register"
            className="font-semibold text-primary hover:underline"
          >
            Create an account
          </Link>
        </p>

        <div className="mt-7 border-t border-border pt-5">
          <p className="text-center text-xs leading-6 text-muted">
            <span className="font-semibold text-foreground">
              SJEC students only.
            </span>{" "}
            Access requires a verified @sjec.ac.in email address.
          </p>
        </div>
      </section>
    </main>
  );
}
