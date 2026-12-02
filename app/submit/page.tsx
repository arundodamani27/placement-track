
"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Alert, PageHeader, PageShell } from "@/components/ui";
import { button, card, hint, input, label } from "@/components/ui/styles";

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
    <PageShell width="narrow">
      <PageHeader
        back={{ href: "/companies", label: "Companies" }}
        eyebrow="Contribute"
        title="Suggest a company"
        description="Know a company that recruits at SJEC but isn't listed? Suggest it here. A placement coordinator reviews every suggestion before it's published."
      />

      <form onSubmit={handleSubmit} className={`${card} mt-8 space-y-6 p-6 sm:p-8`}>
        <div>
          <label htmlFor="company-name" className={label}>
            Company name <span className="text-danger">*</span>
          </label>
          <input
            id="company-name"
            required
            maxLength={150}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Infosys"
            className={input}
          />
          <p className={hint}>Use the official name so it isn&apos;t added twice.</p>
        </div>

        <div>
          <label htmlFor="company-website" className={label}>Website</label>
          <input
            id="company-website"
            type="url"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            placeholder="https://example.com"
            className={input}
          />
        </div>

        <div>
          <label htmlFor="company-description" className={label}>Description</label>
          <textarea
            id="company-description"
            rows={4}
            maxLength={2000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What the company does, and the kind of roles it hires for."
            className={`${input} resize-y`}
          />
        </div>

        {error && <Alert>{error}</Alert>}
        {success && <Alert tone="success">{success}</Alert>}

        <button type="submit" disabled={loading} className={`${button("primary", "lg")} w-full`}>
          {loading ? "Submitting…" : "Submit for review"}
        </button>
      </form>
    </PageShell>
  );
}
