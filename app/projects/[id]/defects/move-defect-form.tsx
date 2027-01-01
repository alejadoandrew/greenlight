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
          className="h-11 min-w-0 flex-1 rounded-lg border border-zinc-400 bg-white px-2 text-base text-zinc-900 lg:h-9 lg:text-sm"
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
          className="h-11 rounded-lg border border-zinc-300 bg-white px-3 font-medium text-zinc-900 hover:bg-zinc-50 disabled:opacity-60 lg:h-9"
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