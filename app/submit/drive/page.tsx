
"use client";

import { type FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Company = {
  id: string;
  name: string;
};

export default function SubmitDrivePage() {
  const router = useRouter();

  const [companies, setCompanies] = useState<Company[]>([]);
  const [companyId, setCompanyId] = useState("");
  const [role, setRole] = useState("");
  const [packageDetails, setPackageDetails] = useState("");
  const [eligibility, setEligibility] = useState("");
  const [driveDate, setDriveDate] = useState("");
  const [selectionProcess, setSelectionProcess] = useState("");

  const [loadingCompanies, setLoadingCompanies] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Shared styling for form fields.
  const inputClasses =
    "w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition placeholder:text-muted-light hover:border-border-strong focus:border-primary focus:ring-4 focus:ring-primary/10 disabled:cursor-not-allowed disabled:opacity-60";

  const labelClasses =
    "mb-2 block text-sm font-semibold text-foreground";

  // Load approved companies.
  useEffect(() => {
    let cancelled = false;

    async function loadCompanies() {
      try {
        const supabase = createClient();

        const { data, error } = await supabase
          .from("companies")
          .select("id, name")
          .eq("status", "approved")
          .order("name");

        if (error) {
          throw error;
        }

        if (!cancelled) {
          setCompanies(data ?? []);
        }
      } catch (err) {
        console.error("Failed to load companies:", err);

        if (!cancelled) {
          setError("Unable to load approved companies.");
        }
      } finally {
        if (!cancelled) {
          setLoadingCompanies(false);
        }
      }
    }

    loadCompanies();

    return () => {
      cancelled = true;
    };
  }, []);

  // Submit a placement drive.
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!companyId || !role.trim()) {
      setError("Choose a company and enter the job role.");
      return;
    }

    if (packageDetails.trim().length > 100) {
      setError("Package details must be under 100 characters.");
      return;
    }

    setSubmitting(true);

    try {
      const supabase = createClient();

      // Verify the current user.
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        router.push("/login?next=/submit/drive");
        return;
      }

      // Only verified SJEC students can submit.
      if (
        !user.email_confirmed_at ||
        !user.email?.toLowerCase().endsWith("@sjec.ac.in")
      ) {
        setError("Please verify your official @sjec.ac.in email first.");
        return;
      }

      // Insert the drive with pending approval status.
      const { error: insertError } = await supabase.from("drives").insert({
        company_id: companyId,
        role: role.trim(),
        package: packageDetails.trim() || null,
        eligibility: eligibility.trim() || null,
        drive_date: driveDate || null,
        selection_process: selectionProcess.trim() || null,
        created_by: user.id,
        status: "pending",
      });

      if (insertError) {
        if (insertError.code === "23505") {
          setError(
            "A drive with this company, role and date already exists.",
          );
        } else {
          throw insertError;
        }

        return;
      }

      // Success message and form reset.
      setSuccess(
        "Placement drive submitted! It will appear publicly after admin approval.",
      );

      setCompanyId("");
      setRole("");
      setPackageDetails("");
      setEligibility("");
      setDriveDate("");
      setSelectionProcess("");
    } catch (err) {
      console.error("Drive submission failed:", err);
      setError("Unable to submit this drive. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-background px-5 py-12 sm:px-8 md:py-16">
      <div className="mx-auto max-w-2xl">

        {/* Back navigation */}
        <Link
          href="/companies"
          className="inline-flex items-center gap-2 text-sm font-semibold text-primary transition hover:text-primary-hover hover:underline"
        >
          <span aria-hidden="true">←</span>
          Back to companies
        </Link>

        {/* Form container */}
        <section className="mt-6 rounded-2xl border border-border bg-surface p-6 shadow-card sm:p-8">

          {/* Heading */}
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-primary">
              Community contribution
            </p>

            <h1 className="mt-3 font-(family-name:--font-display) text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Suggest a placement drive
            </h1>

            <p className="mt-4 text-sm leading-7 text-muted">
              Share a recruitment opportunity for SJEC students. An admin
              will review it before publication.
            </p>
          </div>

          {/* Submission form */}
          <form onSubmit={handleSubmit} className="mt-8 space-y-6">

            {/* Company */}
            <div>
              <label htmlFor="company" className={labelClasses}>
                Company <span className="text-danger">*</span>
              </label>

              <select
                id="company"
                required
                value={companyId}
                onChange={(e) => setCompanyId(e.target.value)}
                disabled={loadingCompanies || companies.length === 0}
                className={inputClasses}
              >
                <option value="">
                  {loadingCompanies
                    ? "Loading companies..."
                    : companies.length
                      ? "Select an approved company"
                      : "No approved companies available"}
                </option>

                {companies.map((company) => (
                  <option key={company.id} value={company.id}>
                    {company.name}
                  </option>
                ))}
              </select>

              {companies.length === 0 && !loadingCompanies && (
                <p className="mt-2 text-sm text-muted">
                  A company must be approved before a drive can be suggested.
                </p>
              )}
            </div>

            {/* Job role */}
            <div>
              <label htmlFor="role" className={labelClasses}>
                Job role <span className="text-danger">*</span>
              </label>

              <input
                id="role"
                type="text"
                required
                maxLength={150}
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Associate Software Engineer"
                className={inputClasses}
              />
            </div>

            {/* Package */}
            <div>
              <label htmlFor="package" className={labelClasses}>
                Package / CTC
              </label>

              <input
                id="package"
                type="text"
                maxLength={100}
                value={packageDetails}
                onChange={(e) => setPackageDetails(e.target.value)}
                placeholder="e.g. ₹6 LPA"
                className={inputClasses}
              />

              <p className="mt-1.5 text-xs text-muted-light">
                Maximum 100 characters.
              </p>
            </div>

            {/* Eligibility */}
            <div>
              <label htmlFor="eligibility" className={labelClasses}>
                Eligibility
              </label>

              <textarea
                id="eligibility"
                rows={4}
                maxLength={2000}
                value={eligibility}
                onChange={(e) => setEligibility(e.target.value)}
                placeholder="CGPA, eligible branches, batch, backlogs..."
                className={`${inputClasses} resize-y`}
              />
            </div>

            {/* Drive date */}
            <div>
              <label htmlFor="drive-date" className={labelClasses}>
                Drive date
              </label>

              <input
                id="drive-date"
                type="date"
                value={driveDate}
                onChange={(e) => setDriveDate(e.target.value)}
                className={inputClasses}
              />
            </div>

            {/* Selection process */}
            <div>
              <label htmlFor="process" className={labelClasses}>
                Selection process
              </label>

              <textarea
                id="process"
                rows={4}
                maxLength={2000}
                value={selectionProcess}
                onChange={(e) => setSelectionProcess(e.target.value)}
                placeholder="e.g. Aptitude, coding test, technical interview, HR"
                className={`${inputClasses} resize-y`}
              />
            </div>

            {/* Error message */}
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-danger/20 bg-danger/10 p-4 text-sm leading-6 text-danger"
              >
                <div className="flex items-start gap-2">
                  <span aria-hidden="true">!</span>
                  <p>{error}</p>
                </div>
              </div>
            )}

            {/* Success message */}
            {success && (
              <div
                role="status"
                className="rounded-xl border border-success/20 bg-success/10 p-4 text-sm leading-6 text-success"
              >
                <div className="flex items-start gap-2">
                  <span aria-hidden="true">✓</span>
                  <p>{success}</p>
                </div>
              </div>
            )}

            {/* Submit button */}
            <button
              type="submit"
              disabled={
                submitting ||
                loadingCompanies ||
                companies.length === 0
              }
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Submitting...
                </>
              ) : (
                <>
                  Submit drive for review
                  <span aria-hidden="true">→</span>
                </>
              )}
            </button>

            <p className="text-center text-xs leading-5 text-muted-light">
              Your submission will remain pending until an administrator
              reviews and approves it.
            </p>
          </form>
        </section>
      </div>
    </main>
  );
}
