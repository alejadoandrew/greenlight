"use client";

import { useActionState } from "react";
import { createTestRun } from "./actions";

const inputStyle =
  "mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900";

type NewTestRunFormProps = {
  projectId: string;
  testCases: { id: string; ref_no: number; title: string }[];
};

export default function NewTestRunForm({ projectId, testCases }: NewTestRunFormProps) {
  const [state, formAction, pending] = useActionState(createTestRun.bind(null, projectId), null);

  return (
    <form
      action={formAction}
      className="max-w-md space-y-4 rounded-lg border border-zinc-200 bg-white p-4"
    >
      <label className="block text-sm font-medium">
        Name
        < input
          name="name"
          defaultValue={state?.name}
          maxLength={100}
          required
          className={inputStyle}
        />
      </label>

      <label className="block text-sm font-medium">
        Build version (optional)
        < input name="build_version" defaultValue={state?.buildVersion} className={inputStyle} />
      </label>

      <label className="block text-sm font-medium">
        Environment (optional)
        < input name="environment" defaultValue={state?.environment} className={inputStyle} />
      </label>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Test cases</legend>
        {testCases.map((testCase) => (
          <label key={testCase.id} className="flex gap-2 text-sm">
            < input
              type="checkbox"
              name="test_case_ids"
              value={testCase.id}
              defaultChecked={state?.testCaseIds.includes(testCase.id)}
            />
            TC-{testCase.ref_no}: {testCase.title}
          </label>
        ))}
      </fieldset>

      {state?.error && (
        <p role="alert" className="text-sm text-red-700">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-green-700 px-4 py-2 font-medium text-white hover:bg-green-800 disabled:opacity-60"
      >
        {pending ? "Creating..." : "Create test run"}
      </button>
    </form>
  );
}