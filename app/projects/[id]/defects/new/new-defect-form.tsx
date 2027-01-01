"use client";

import { useActionState } from "react";
import { createDefect } from "./actions";
import { PRIORITIES } from "../../options";
import { SEVERITIES } from "../options";

const inputStyle =
  "mt-1 w-full rounded-lg border border-zinc-400 bg-white px-3 py-2.5 text-base text-zinc-900";

type NewDefectFormProps = {
  projectId: string;
  testRunId: string;
  testResultId: string;
  stepsToReproduce: string;
  expectedResult: string;
  actualResult: string;
};

export default function NewDefectForm(props: NewDefectFormProps) {
  const [state, formAction, pending] = useActionState(
    createDefect.bind(null, props.projectId, props.testRunId, props.testResultId),
    null,
  );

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
        Steps to reproduce (optional)
        < textarea
          name="steps_to_reproduce"
          defaultValue={state?.stepsToReproduce ?? props.stepsToReproduce}
          rows={5}
          className={inputStyle}
        />
      </label>

      <label className="block text-sm font-medium">
        Expected result (optional)
        < textarea
          name="expected_result"
          defaultValue={state?.expectedResult ?? props.expectedResult}
          rows={5}
          className={inputStyle}
        />
      </label>

      <label className="block text-sm font-medium">
        Actual result
        < textarea
          name="actual_result"
          defaultValue={state?.actualResult ?? props.actualResult}
          rows={3}
          required
          className={inputStyle}
        />
      </label>

      <label className="block text-sm font-medium">
        Severity
        < select
          key={state?.severity}
          name="severity"
          defaultValue={state?.severity ?? "medium"}
          className={inputStyle}
        >
          {SEVERITIES.map((severity) => (
            <option key={severity}>{severity}</option>
          ))}
        </select>
      </label>

      <label className="block text-sm font-medium">
        Priority
        < select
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
        {pending ? "Reporting..." : "Report defect"}
      </button>
    </form>
  );
}