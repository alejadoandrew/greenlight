"use client";

import { useActionState } from "react";
import { moveDefect } from "./actions";
import { DEFECT_STATUSES } from "./options";

type MoveDefectFormProps = {
  projectId: string;
  defectId: string;
  refNo: number;
  status: string;
};

export default function MoveDefectForm(props: MoveDefectFormProps) {
  const [state, formAction, pending] = useActionState(
    moveDefect.bind(null, props.projectId, props.defectId),
    null,
  );

  // A defect can move to any column except the one it is in
  const otherStatuses = DEFECT_STATUSES.filter((option) => option !== props.status);

  return (
    <form action={formAction} className="space-y-2">
      <div className="flex gap-2">
        < select
          name="status"
          aria-label={`Move BUG-${props.refNo} to`}
          defaultValue=""
          required
          className="min-w-0 flex-1 rounded-md border border-zinc-300 bg-white px-2 py-1 text-zinc-900"
        >
          <option value="" disabled>
            Move to...
          </option>
          {otherStatuses.map((option) => (
            <option key={option} value={option}>
              {option.replaceAll("_", " ")}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-green-700 px-3 py-1 font-medium text-white hover:bg-green-800 disabled:opacity-60"
        >
          {pending ? "Moving..." : "Move"}
        </button>
      </div>

      {state?.error && (
        <p role="alert" className="text-red-700">
          {state.error}
        </p>
      )}
    </form>
  );
}