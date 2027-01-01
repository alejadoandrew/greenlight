"use client";

import { useActionState } from "react";
import { createTestCase } from "./actions";
import { PRIORITIES, TEST_TYPES } from "./options";

const inputStyle =
  "mt-1 w-full rounded-lg border border-zinc-400 bg-white px-3 py-2.5 text-base text-zinc-900";

export default function NewTestCaseForm({ projectId }: { projectId: string }) {
  const [state, formAction, pending] = useActionState(createTestCase.bind(null, projectId), null);

  return (
    <form
      action={formAction}
      className="max-w-md space-y-4 rounded-xl border border-zinc-200 bg-white p-4"
    >
      <label className="block text-sm font-medium">
        Title
        < input
          name="title"
          defaultValue={state?.title}
          maxLength={200}
          required
          className={inputStyle}
        />
      </label>

      <label className="block text-sm font-medium">
        Description (optional)
        <textarea
          name="description"
          defaultValue={state?.description}
          rows={3}
          className={inputStyle}
        />
      </label>
      
      <label className="block text-sm font-medium">
        Preconditions (optional)
        <textarea
          name="preconditions"
          defaultValue={state?.preconditions}
          rows={3}
          className={inputStyle}
        />
      </label>

      <label className="block text-sm font-medium">
        Priority
        <select
          key={state?.priority}
          name="priority"
          defaultValue={state?.priority ?? "medium"}
          className={inputStyle}
        >
          {PRIORITIES.map((priority) => (
            <option key={priority}>{priority}</option>
          ))}
        </select>
      </label>

      <label className="block text-sm font-medium">
        Type
        <select
          key={state?.testType}
          name="test_type"
          defaultValue={state?.testType ?? "functional"}
          className={inputStyle}
        >
          {TEST_TYPES.map((testType) => (
            <option key={testType}>{testType}</option>
          ))}
        </select>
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
        {pending ? "Creating..." : "Create test case"}
      </button>
    </form>
  );
}