
"use client";

import { type FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Alert, PageHeader, PageShell } from "@/components/ui";
import { button, card, hint, input, label } from "@/components/ui/styles";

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

  const inputClasses = input;
  const labelClasses = label;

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
    <PageShell width="narrow">
      <PageHeader
        back={{ href: "/drives", label: "Drives" }}
        eyebrow="Contribute"
        title="Add a placement drive"
        description="Log a campus recruitment drive so juniors can see who visited, what they offered and how selection worked. A placement coordinator reviews it before it's published."
      />

          <form onSubmit={handleSubmit} className={`${card} mt-8 space-y-6 p-6 sm:p-8`}>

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
                <p className={hint}>
                  A company must be approved before a drive can be added.{" "}
                  <Link href="/submit" className="font-semibold text-primary hover:underline">
                    Suggest the company
                  </Link>{" "}
                  first.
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

              <p className={hint}>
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

            {error && <Alert>{error}</Alert>}
            {success && <Alert tone="success">{success}</Alert>}

            {/* Submit button */}
            <button
              type="submit"
              disabled={
                submitting ||
                loadingCompanies ||
                companies.length === 0
              }
              className={`${button("primary", "lg")} w-full`}
            >
              {submitting ? (
                <>
                  <span className="size-4 animate-spin rounded-full border-2 border-current/30 border-t-current" />
                  Submitting...
                </>
              ) : (
                <>
                  Submit drive for review
                  <span aria-hidden="true">→</span>
                </>
              )}
            </button>

                      </form>
    </PageShell>
  );
}
