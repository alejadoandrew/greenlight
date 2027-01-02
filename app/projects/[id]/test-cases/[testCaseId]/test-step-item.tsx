"use client";

import { useActionState, useState } from "react";
import ConfirmDeleteForm from "../../confirm-delete-form";
import { deleteTestStep, updateTestStep, type TestStepState } from "./actions";

const inputStyle =
  "mt-1 w-full rounded-lg border border-zinc-400 bg-white px-3 py-2.5 text-base text-zinc-900";

const plainButton =
  "h-11 rounded-lg border border-zinc-300 bg-white px-4 font-medium hover:bg-zinc-50";

type TestStepItemProps = {
  projectId: string;
  testCaseId: string;
  stepId: string;
  action: string;
  expectedResult: string;
  canEdit: boolean;
};

// Shows one step, or a form to change it after someone clicks "Edit step"
export default function TestStepItem({
  projectId,
  testCaseId,
  stepId,
  action,
  expectedResult,
  canEdit,
}: TestStepItemProps) {
  const [isEditing, setIsEditing] = useState(false);

  async function saveStep(prev: TestStepState, formData: FormData) {
    const result = await updateTestStep(projectId, testCaseId, stepId, prev, formData);

    // No error came back, so the step is saved and the form can close
    if (!result) {
      setIsEditing(false);
    }

    return result;
  }

  const [state, formAction, pending] = useActionState(saveStep, null);

  if (isEditing) {
    return (
      <form action={formAction} className="min-w-0 flex-1 space-y-4">
        <label className="block font-medium">
          Action
          <textarea
            name="action"
            defaultValue={state?.action ?? action}
            rows={2}
            required
            className={inputStyle}
          />
        </label>

        <label className="block font-medium">
          Expected result
          <textarea
            name="expected_result"
            defaultValue={state?.expectedResult ?? expectedResult}
            rows={2}
            required
            className={inputStyle}
          />
        </label>

        {state?.error && (
          <p role="alert" className="text-red-700">
            {state.error}
          </p>
        )}

        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            disabled={pending}
            className="h-11 rounded-lg bg-green-700 px-4 font-medium text-white hover:bg-green-800 disabled:opacity-60"
          >
            {pending ? "Saving..." : "Save step"}
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => setIsEditing(false)}
            className={plainButton}
          >
            Cancel
          </button>
        </div>
      </form>
    );
  }

  // Phones: action above expected result. Computers: side by side.
  return (
    <div className="min-w-0 flex-1 space-y-4">
      <dl className="grid gap-3 break-words sm:grid-cols-2 sm:gap-6">
        <div>
          <dt className="text-zinc-600">Action</dt>
          <dd className="mt-1 text-base whitespace-pre-line">{action}</dd>
        </div>
        <div>
          <dt className="text-zinc-600">Expected result</dt>
          <dd className="mt-1 text-base whitespace-pre-line">{expectedResult}</dd>
        </div>
      </dl>

      {canEdit && (
        <div className="flex flex-wrap items-start gap-2">
          <button type="button" onClick={() => setIsEditing(true)} className={plainButton}>
            Edit step
          </button>
          <ConfirmDeleteForm
            label="Delete step"
            action={deleteTestStep.bind(null, projectId, testCaseId, stepId)}
          />
        </div>
      )}
    </div>
  );
}