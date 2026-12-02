
"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function SubmitCompanyPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [website, setWebsite] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    const normalizedName = name.trim();

    if (!normalizedName) {
      setError("Company name is required.");
      return;
    }

    if (
      website.trim() &&
      !/^https?:\/\/.+\..+/i.test(website.trim())
    ) {
      setError("Enter a valid website URL starting with http:// or https://.");
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        router.push("/login?next=/submit");
        return;
      }

      if (
        !user.email_confirmed_at ||
        !user.email?.toLowerCase().endsWith("@sjec.ac.in")
      ) {
        setError("Please verify your official @sjec.ac.in email before submitting.");
        return;
      }

      const { data: existing, error: duplicateError } = await supabase
        .from("companies")
        .select("id")
        .ilike("name", normalizedName)
        .limit(1);

      if (duplicateError) throw duplicateError;

      if (existing && existing.length > 0) {
        setError(
          "This company already exists or has already been suggested. Please check the company directory."
        );
        return;
      }

      const { error: insertError } = await supabase
        .from("companies")
        .insert({
          name: normalizedName,
          website: website.trim() || null,
          description: description.trim() || null,
          created_by: user.id,
          status: "pending",
        });

      if (insertError) {
        if (insertError.code === "23505") {
          setError("This company has already been submitted.");
        } else {
          throw insertError;
        }
        return;
      }

      setSuccess(
        "Company submitted successfully! It will appear publicly after admin approval."
      );
      setName("");
      setWebsite("");
      setDescription("");
    } catch (err) {
      console.error("Company submission failed:", err);
      setError("Unable to submit the company. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#F6F8FB] px-6 py-12 md:py-16">
      <div className="mx-auto max-w-2xl">
        <Link
          href="/companies"
          className="text-sm font-semibold text-[#1B4B91] hover:underline"
        >
          ← Back to companies
        </Link>

        <section className="mt-6 rounded-2xl border border-[#E7EBF2] bg-white p-6 sm:p-8">
          <p className="text-sm font-semibold uppercase tracking-wide text-[#1B4B91]">
            Community contribution
          </p>

          <h1 className="mt-3 text-3xl font-bold text-[#0B1B33]">
            Suggest a company
          </h1>

          <p className="mt-3 text-sm leading-6 text-[#5B6B85]">
            Help SJEC students discover placement opportunities. Your
            suggestion will be reviewed by an administrator before publication.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label htmlFor="company-name" className="mb-2 block text-sm font-semibold text-[#0B1B33]">
                Company name *
              </label>
              <input
                id="company-name"
                required
                maxLength={150}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Infosys"
                className="w-full rounded-lg border border-[#D8DEE9] px-4 py-3 outline-none focus:border-[#1B4B91] focus:ring-2 focus:ring-[#1B4B91]/20"
              />
            </div>

            <div>
              <label htmlFor="company-website" className="mb-2 block text-sm font-semibold text-[#0B1B33]">
                Company website
              </label>
              <input
                id="company-website"
                type="url"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://example.com"
                className="w-full rounded-lg border border-[#D8DEE9] px-4 py-3 outline-none focus:border-[#1B4B91] focus:ring-2 focus:ring-[#1B4B91]/20"
              />
            </div>

            <div>
              <label htmlFor="company-description" className="mb-2 block text-sm font-semibold text-[#0B1B33]">
                Description
              </label>
              <textarea
                id="company-description"
                rows={4}
                maxLength={2000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Briefly describe the company or its work."
                className="w-full resize-y rounded-lg border border-[#D8DEE9] px-4 py-3 outline-none focus:border-[#1B4B91] focus:ring-2 focus:ring-[#1B4B91]/20"
              />
            </div>

            {error && (
              <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {error}
              </p>
            )}

            {success && (
              <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-800">
                {success}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-[#1B4B91] px-5 py-3 font-semibold text-white transition hover:bg-[#102A54] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Submitting..." : "Submit for review"}
            </button>

            <p className="text-xs leading-5 text-[#5B6B85]">
              Only verified SJEC college accounts can submit. Duplicate
              submissions may be rejected. Publication requires admin approval.
            </p>
          </form>
        </section>
      </div>
    </main>
  );
}
