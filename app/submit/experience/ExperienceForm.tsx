"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { submitExperience } from "./actions";

export type DriveOption = { id: string; label: string; company: string };

const MIN_EXPERIENCE = 100;

const inputClasses =
  "w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition placeholder:text-muted-light hover:border-border-strong focus:border-primary focus:ring-4 focus:ring-primary/10 disabled:cursor-not-allowed disabled:opacity-60";
const labelClasses = "mb-2 block text-sm font-semibold text-foreground";
const hintClasses = "mt-1.5 text-xs text-muted-light";

export default function ExperienceForm({
  drives,
  initialDriveId,
}: {
  drives: DriveOption[];
  initialDriveId: string;
}) {
  const [state, formAction, pending] = useActionState(submitExperience, null);

  // Controlled fields so a failed submit never wipes a long write-up.
  const [driveId, setDriveId] = useState(initialDriveId);
  const [rounds, setRounds] = useState("");
  const [experience, setExperience] = useState("");
  const [tips, setTips] = useState("");

  if (state?.ok) {
    return (
      <div role="status" className="mt-8 rounded-xl border border-success/20 bg-success/10 p-6">
        <p className="font-semibold text-foreground">Experience submitted</p>
        <p className="mt-2 text-sm leading-6 text-muted">{state.message}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href={`/drives/${driveId}`}
            className="rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
          >
            Go to the drive page
          </Link>
          <Link
            href="/drives"
            className="rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-surface-secondary"
          >
            Browse drives
          </Link>
        </div>
      </div>
    );
  }

  const remaining = MIN_EXPERIENCE - experience.trim().length;

  return (
    <form action={formAction} className="mt-8 space-y-6">
      <div>
        <label htmlFor="drive" className={labelClasses}>
          Which drive did you attend? <span className="text-danger">*</span>
        </label>
        <select
          id="drive"
          name="drive_id"
          required
          value={driveId}
          onChange={(e) => setDriveId(e.target.value)}
          className={inputClasses}
        >
          <option value="">Select a drive</option>
          {drives.map((drive) => (
            <option key={drive.id} value={drive.id}>
              {drive.label}
            </option>
          ))}
        </select>
        <p className={hintClasses}>
          Not listed?{" "}
          <Link href="/submit/drive" className="font-semibold text-primary hover:underline">
            Add the drive
          </Link>{" "}
          first.
        </p>
      </div>

      <div>
        <label htmlFor="rounds" className={labelClasses}>
          Rounds
        </label>
        <input
          id="rounds"
          name="rounds"
          maxLength={300}
          value={rounds}
          onChange={(e) => setRounds(e.target.value)}
          placeholder="e.g. Aptitude → Coding test → Technical interview → HR"
          className={inputClasses}
        />
      </div>

      <div>
        <label htmlFor="experience" className={labelClasses}>
          Your experience <span className="text-danger">*</span>
        </label>
        <textarea
          id="experience"
          name="experience"
          required
          rows={10}
          minLength={MIN_EXPERIENCE}
          maxLength={8000}
          value={experience}
          onChange={(e) => setExperience(e.target.value)}
          placeholder={
            "Walk through each round:\n• What topics or questions came up?\n• How long was it, and how hard did it feel?\n• What did the interviewers focus on?"
          }
          className={`${inputClasses} resize-y`}
        />
        <p className={hintClasses}>
          {remaining > 0
            ? `${remaining} more characters needed.`
            : `${experience.trim().length} / 8000 characters.`}{" "}
          Don&apos;t share actual test papers or interviewers&apos; personal details.
        </p>
      </div>

      <div>
        <label htmlFor="tips" className={labelClasses}>
          Preparation tips for juniors
        </label>
        <textarea
          id="tips"
          name="tips"
          rows={5}
          maxLength={3000}
          value={tips}
          onChange={(e) => setTips(e.target.value)}
          placeholder="Resources you used, topics to focus on, what you'd do differently…"
          className={`${inputClasses} resize-y`}
        />
      </div>

      {state && !state.ok && (
        <div role="alert" className="rounded-xl border border-danger/20 bg-danger/10 p-4 text-sm leading-6 text-danger">
          {state.message}
        </div>
      )}

      <button
        type="submit"
        disabled={pending}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Submitting…" : "Submit for review →"}
      </button>

      <p className="text-center text-xs leading-5 text-muted-light">
        A placement coordinator reviews every experience before it&apos;s published.
        Your name from{" "}
        <Link href="/profile" className="font-semibold text-primary hover:underline">
          your profile
        </Link>{" "}
        is shown with it, so juniors know who to thank or ask.
      </p>
    </form>
  );
}
