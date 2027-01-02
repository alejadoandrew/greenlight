"use client";

import { useActionState } from "react";
import { EDITABLE_STATUSES, PRIORITIES, TEST_TYPES } from "../../../options";
import { updateTestCase } from "./actions";

const inputStyle =
  "mt-1 w-full rounded-lg border border-zinc-400 bg-white px-3 py-2.5 text-base text-zinc-900";

type EditTestCaseFormProps = {
  projectId: string;
  testCaseId: string;
  saved: {
    title: string;
    description: string;
    preconditions: string;
    priority: string;
    testType: string;
    status: string;
  };
};

export default function EditTestCaseForm({ projectId, testCaseId, saved }: EditTestCaseFormProps) {
  const [state, formAction, pending] = useActionState(
    updateTestCase.bind(null, projectId, testCaseId),
    null,
  );

  // After an error, show what the person typed. Otherwise show what is saved.
  const values = state ?? saved;

  return (
    <form
      action={formAction}
      className="max-w-md space-y-4 rounded-xl border border-zinc-200 bg-white p-4"
    >
      <label className="block text-sm font-medium">
        Title
        < input
          name="title"
          defaultValue={values.title}
          maxLength={200}
          required
          className={inputStyle}
        />
      </label>

      <label className="block text-sm font-medium">
        Description (optional)
        <textarea
          name="description"
          defaultValue={values.description}
          rows={3}
          className={inputStyle}
        />
      </label>

      <label className="block text-sm font-medium">
        Preconditions (optional)
        <textarea
          name="preconditions"
          defaultValue={values.preconditions}
          rows={3}
          className={inputStyle}
        />
      </label>

      <label className="block text-sm font-medium">
        Priority
        < select
          key={values.priority}
          name="priority"
          defaultValue={values.priority}
          className={inputStyle}
        >
          {PRIORITIES.map((priority) => (
            <option key={priority}>{priority}</option>
          ))}
        </select>
      </label>

      <label className="block text-sm font-medium">
        Type
        < select
          key={values.testType}
          name="test_type"
          defaultValue={values.testType}
          className={inputStyle}
        >
          {TEST_TYPES.map((testType) => (
            <option key={testType}>{testType}</option>
          ))}
        </select>
      </label>

      <label className="block text-sm font-medium">
        Status
        < select
          key={values.status}
          name="status"
          defaultValue={values.status}
          className={inputStyle}
        >
          {EDITABLE_STATUSES.map((status) => (
            <option key={status}>{status}</option>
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
        {pending ? "Saving..." : "Save changes"}
      </button>
    </form>
  );
}