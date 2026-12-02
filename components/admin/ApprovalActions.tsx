"use client";

import { useActionState } from "react";
import { reviewSubmission } from "@/app/admin/actions";
import type { ReviewStatus } from "@/lib/supabase/admin";

type Props = {
  table: "companies" | "drives" | "experiences";
  id: string;
  status: ReviewStatus;
  /** Shown in the reject confirmation prompt. */
  label: string;
};

export default function ApprovalActions({ table, id, status, label }: Props) {
  const [state, formAction, pending] = useActionState(reviewSubmission, null);

  const base =
    "rounded-lg px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60";

  return (
    <form action={formAction} className="flex flex-col items-start gap-2 sm:items-end">
      <input type="hidden" name="table" value={table} />
      <input type="hidden" name="id" value={id} />

      <div className="flex flex-wrap gap-2">
        {status !== "approved" && (
          <button
            type="submit"
            name="decision"
            value="approved"
            disabled={pending}
            className={`${base} bg-primary text-on-primary hover:bg-primary-hover`}
          >
            {status === "rejected" ? "Approve instead" : "Approve"}
          </button>
        )}

        {status !== "rejected" && (
          <button
            type="submit"
            name="decision"
            value="rejected"
            disabled={pending}
            onClick={(event) => {
              const question =
                status === "approved"
                  ? `Unpublish "${label}"? It will be hidden from students.`
                  : `Reject "${label}"?`;
              if (!window.confirm(question)) event.preventDefault();
            }}
            className={`${base} border border-danger/30 text-danger hover:bg-danger/10`}
          >
            {status === "approved" ? "Unpublish" : "Reject"}
          </button>
        )}

        {status !== "pending" && (
          <button
            type="submit"
            name="decision"
            value="pending"
            disabled={pending}
            className={`${base} border border-border text-muted hover:bg-surface-secondary hover:text-foreground`}
          >
            Back to pending
          </button>
        )}
      </div>

      <p aria-live="polite" className="min-h-5 text-xs">
        {pending ? (
          <span className="text-muted">Saving…</span>
        ) : state ? (
          <span className={state.ok ? "text-success" : "text-danger"}>
            {state.message}
          </span>
        ) : null}
      </p>
    </form>
  );
}
