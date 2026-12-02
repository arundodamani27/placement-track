
"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import AuthShell from "@/components/AuthShell";
import { Alert } from "@/components/ui";
import { button, input, label } from "@/components/ui/styles";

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

  const inputClass = input;

  return (
    <AuthShell
      title="Welcome back"
      description="Sign in with your verified SJEC college email."
      footer={
        <>
          New to PlacementTrack?{" "}
          <Link href="/register" className="font-semibold text-primary hover:underline">
            Create an account
          </Link>
        </>
      }
    >
        <form onSubmit={handleSubmit} className="space-y-5">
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
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
              placeholder="Enter your password"
            />
          </div>

          {error && <Alert>{error}</Alert>}

          <button
            type="submit"
            disabled={loading}
            className={`${button("primary", "lg")} w-full`}
          >
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>
    </AuthShell>
  );
}
