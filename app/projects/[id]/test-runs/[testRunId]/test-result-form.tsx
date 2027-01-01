"use client";

import { useActionState, useState } from "react";
import { getColor } from "@/app/badge";
import { saveTestResult } from "./actions";
import { RESULT_STATUSES } from "./options";

// 16px text on phones, because iPhones zoom in on anything smaller
const inputStyle = "rounded-lg border border-zinc-400 px-3 text-base lg:text-sm";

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
  // Changes the color as soon as another result is picked
  const [picked, setPicked] = useState(props.status);
  const status = state?.status ?? props.status;
  const actualResult = state?.actualResult ?? props.actualResult ?? "";

  return (
    <form action={formAction} className="space-y-2 text-sm">
      <div className="flex flex-wrap gap-2 xl:flex-nowrap xl:items-start">
        < select
          key={status}
          name="status"
          aria-label="Result"
          defaultValue={status}
          onChange={(event) => setPicked(event.target.value)}
          className={`${inputStyle} h-11 min-w-0 flex-1 font-medium lg:h-10 xl:w-36 xl:flex-none ${getColor(picked)}`}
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
          className={`${inputStyle} order-last w-full bg-white py-2 text-zinc-900 xl:order-none xl:min-w-0 xl:flex-1`}
        />

        <button
          type="submit"
          disabled={pending}
          className="h-11 rounded-lg border border-zinc-300 bg-white px-4 font-medium text-zinc-900 hover:bg-zinc-50 disabled:opacity-60 lg:h-10"
        >
          {pending ? "Saving..." : "Save"}
        </button>
      </div>

      {state?.error && (
        <p role="alert" className="text-red-700">
          {state.error}
        </p>
      )}
      {state && !state.error && !pending && <p role="status">Saved.</p>}
    </form>
  );
}