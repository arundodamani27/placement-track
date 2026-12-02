"use client";

import { useActionState, useState } from "react";
import { BRANCHES, graduationYearOptions } from "@/lib/constants";
import { saveProfile } from "./actions";

type Values = {
  full_name: string;
  branch: string;
  graduation_year: string;
  placed_company: string;
  bio: string;
  linkedin_url: string;
  contact_email: string;
  open_to_help: boolean;
};

const inputClasses =
  "w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition placeholder:text-muted-light hover:border-border-strong focus:border-primary focus:ring-4 focus:ring-primary/10";
const labelClasses = "mb-2 block text-sm font-semibold text-foreground";
const hintClasses = "mt-1.5 text-xs text-muted-light";

export default function ProfileForm({
  initial,
  collegeEmail,
}: {
  initial: Values;
  collegeEmail: string;
}) {
  const [state, formAction, pending] = useActionState(saveProfile, null);
  const [values, setValues] = useState<Values>(initial);
  const years = graduationYearOptions();

  const set =
    <K extends keyof Values>(key: K) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      const target = event.target;
      const next =
        target instanceof HTMLInputElement && target.type === "checkbox"
          ? target.checked
          : target.value;
      setValues((v) => ({ ...v, [key]: next }));
    };

  return (
    <form action={formAction} className="mt-8 space-y-6">
      <div>
        <label htmlFor="full_name" className={labelClasses}>
          Full name <span className="text-danger">*</span>
        </label>
        <input
          id="full_name"
          name="full_name"
          required
          maxLength={100}
          value={values.full_name}
          onChange={set("full_name")}
          className={inputClasses}
        />
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="branch" className={labelClasses}>
            Branch
          </label>
          <select id="branch" name="branch" value={values.branch} onChange={set("branch")} className={inputClasses}>
            <option value="">Select branch</option>
            {BRANCHES.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="graduation_year" className={labelClasses}>
            Graduation year
          </label>
          <select
            id="graduation_year"
            name="graduation_year"
            value={values.graduation_year}
            onChange={set("graduation_year")}
            className={inputClasses}
          >
            <option value="">Select year</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="placed_company" className={labelClasses}>
          Placed at
        </label>
        <input
          id="placed_company"
          name="placed_company"
          maxLength={150}
          value={values.placed_company}
          onChange={set("placed_company")}
          placeholder="e.g. Infosys — Systems Engineer"
          className={inputClasses}
        />
        <p className={hintClasses}>Leave blank if you haven&apos;t been placed yet.</p>
      </div>

      <div>
        <label htmlFor="bio" className={labelClasses}>
          About you
        </label>
        <textarea
          id="bio"
          name="bio"
          rows={4}
          maxLength={1000}
          value={values.bio}
          onChange={set("bio")}
          placeholder="What you can help juniors with: DSA, aptitude, resume reviews, a particular company's process…"
          className={`${inputClasses} resize-y`}
        />
      </div>

      <fieldset className="rounded-xl border border-border p-5">
        <legend className="px-2 text-sm font-semibold text-foreground">How juniors can reach you</legend>
        <p className="text-xs leading-5 text-muted">
          Anything you enter here is visible to every signed-in SJEC student.
          Leave both blank if you&apos;d rather not be contacted.
        </p>

        <div className="mt-4 space-y-5">
          <div>
            <label htmlFor="linkedin_url" className={labelClasses}>
              LinkedIn
            </label>
            <input
              id="linkedin_url"
              name="linkedin_url"
              type="url"
              value={values.linkedin_url}
              onChange={set("linkedin_url")}
              placeholder="https://www.linkedin.com/in/your-name"
              className={inputClasses}
            />
          </div>
          <div>
            <label htmlFor="contact_email" className={labelClasses}>
              Contact email
            </label>
            <input
              id="contact_email"
              name="contact_email"
              type="email"
              value={values.contact_email}
              onChange={set("contact_email")}
              placeholder={collegeEmail || "you@example.com"}
              className={inputClasses}
            />
            {collegeEmail && !values.contact_email && (
              <button
                type="button"
                onClick={() => setValues((v) => ({ ...v, contact_email: collegeEmail }))}
                className="mt-1.5 text-xs font-semibold text-primary hover:underline"
              >
                Use my college email
              </button>
            )}
          </div>

          <label className="flex cursor-pointer items-start gap-3 rounded-lg bg-surface-secondary p-4">
            <input
              type="checkbox"
              name="open_to_help"
              checked={values.open_to_help}
              onChange={set("open_to_help")}
              className="mt-0.5 size-4 accent-[var(--primary)]"
            />
            <span>
              <span className="block text-sm font-semibold text-foreground">I&apos;m open to helping juniors</span>
              <span className="mt-1 block text-xs leading-5 text-muted">
                Lists you in the seniors directory&apos;s &ldquo;open to help&rdquo; filter.
              </span>
            </span>
          </label>
        </div>
      </fieldset>

      {state && (
        <div
          role={state.ok ? "status" : "alert"}
          className={`rounded-xl border p-4 text-sm leading-6 ${
            state.ok
              ? "border-success/20 bg-success/10 text-success"
              : "border-danger/20 bg-danger/10 text-danger"
          }`}
        >
          {state.message}
        </div>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-primary px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Saving…" : "Save profile"}
      </button>
    </form>
  );
}
