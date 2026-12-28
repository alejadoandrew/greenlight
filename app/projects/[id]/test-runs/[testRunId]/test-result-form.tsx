"use client";

import { useActionState } from "react";
import { saveTestResult } from "./actions";
import { RESULT_STATUSES } from "./options";

const inputStyle = "w-full rounded-md border border-zinc-300 bg-white px-2 py-1 text-zinc-900";

type TestResultFormProps = {
  projectId: string;
  testRunId: string;
  resultId: string;
  status: string;
  actualResult: string | null;
};

export default function TestResultForm(props: TestResultFormProps) {
  const [state, formAction, pending] = useActionState(
    saveTestResult.bind(null, props.projectId, props.testRunId, props.resultId),
    null,
  );
  const status = state?.status ?? props.status;
  const actualResult = state?.actualResult ?? props.actualResult ?? "";

  return (
    <form action={formAction} className="min-w-56 space-y-2">
      < select
        key={status}
        name="status"
        aria-label="Result"
        defaultValue={status}
        className={inputStyle}
      >
        {RESULT_STATUSES.map((option) => (
          <option key={option} value={option}>
            {option.replace("_", " ")}
          </option>
        ))}
      </select>

      < textarea
        name="actual_result"
        aria-label="Actual result"
        placeholder="What actually happened?"
        rows={2}
        defaultValue={actualResult}
        className={inputStyle}
      />

      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-green-700 px-3 py-1 font-medium text-white hover:bg-green-800 disabled:opacity-60"
      >
        {pending ? "Saving..." : "Save"}
      </button>

      {state?.error && (
        <p role="alert" className="text-red-700">
          {state.error}
        </p>
      )}
      {state && !state.error && !pending && <p role="status">Saved.</p>}
    </form>
  );
}