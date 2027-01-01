"use client";

import { useActionState } from "react";
import { createTestStep } from "./actions";

const inputStyle =
  "mt-1 w-full rounded-lg border border-zinc-400 bg-white px-3 py-2.5 text-base text-zinc-900";

type NewTestStepFormProps = { projectId: string; testCaseId: string };

export default function NewTestStepForm({ projectId, testCaseId }: NewTestStepFormProps) {
  const [state, formAction, pending] = useActionState(
    createTestStep.bind(null, projectId, testCaseId),
    null,
  );

  return (
    <form
      action={formAction}
      className="max-w-md space-y-4 rounded-xl border border-zinc-200 bg-white p-4"
    >
      <label className="block text-sm font-medium">
        Action
        <textarea
          name="action"
          defaultValue={state?.action}
          rows={2}
          required
          className={inputStyle}
        />
      </label>

      <label className="block text-sm font-medium">
        Expected result
        <textarea
          name="expected_result"
          defaultValue={state?.expectedResult}
          rows={2}
          required
          className={inputStyle}
        />
      </label>

      {state?.error && (
        <p role="alert" className="text-sm text-red-700">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="h-11 rounded-lg bg-green-700 px-4 font-medium text-white hover:bg-green-800 disabled:opacity-60"
      >
        {pending ? "Adding..." : "Add step"}
      </button>
    </form>
  );
}