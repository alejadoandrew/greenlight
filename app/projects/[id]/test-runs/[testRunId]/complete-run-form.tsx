"use client";

import { useActionState } from "react";
import { completeTestRun } from "./actions";

type CompleteRunFormProps = { projectId: string; testRunId: string };

export default function CompleteRunForm({ projectId, testRunId }: CompleteRunFormProps) {
  const [state, formAction, pending] = useActionState(
    completeTestRun.bind(null, projectId, testRunId),
    null,
  );

  return (
    <form action={formAction} className="space-y-3 rounded-xl border border-zinc-200 bg-white p-4">
      <p className="text-sm text-zinc-600">
        Save every result first. Results can&apos;t be changed after the run is completed.
      </p>
      <button
        type="submit"
        disabled={pending}
        className="h-11 w-full rounded-lg bg-green-700 px-4 font-medium text-white hover:bg-green-800 disabled:opacity-60 sm:w-auto"
      >
        {pending ? "Completing..." : "Complete run"}
      </button>
      {state?.error && (
        <p role="alert" className="text-sm text-red-700">
          {state.error}
        </p>
      )}
    </form>
  );
}