"use client";

import { useActionState } from "react";
import Badge from "@/app/badge";
import type { DraftTestCase } from "@/lib/gemini";
import { saveDrafts } from "./actions";

type SaveDraftsFormProps = { projectId: string; drafts: DraftTestCase[] };

export default function SaveDraftsForm({ projectId, drafts }: SaveDraftsFormProps) {
  const [state, formAction, pending] = useActionState(saveDrafts.bind(null, projectId), null);

  return (
    <form action={formAction} className="max-w-2xl space-y-4">
      <h2 className="text-xl font-semibold">Drafts</h2>
      <p className="text-sm text-zinc-600">
        Read each draft and tick the ones you want to keep. AI can make mistakes.
      </p>

      {drafts.map((draft, index) => {
        const value = JSON.stringify(draft);
        return (
          <article
            key={index}
            className="space-y-2 rounded-xl border border-zinc-200 bg-white p-4 text-sm"
          >
            <label className="flex items-start gap-3 text-base font-semibold">
              < input
                type="checkbox"
                name="picked"
                value={value}
                defaultChecked={state?.picked.includes(value)}
                className="mt-0.5 size-5 shrink-0 accent-green-700"
              />
              {draft.title}
            </label>
            <div className="flex flex-wrap items-center gap-2 text-zinc-600">
              Priority <Badge value={draft.priority} />
              Type <Badge value={draft.test_type} />
            </div>
            {draft.description && <p>{draft.description}</p>}
            {draft.preconditions && (
              <p className="whitespace-pre-line">Preconditions: {draft.preconditions}</p>
            )}
            <ol className="list-decimal space-y-2 pl-5">
              {draft.steps.map((step, stepIndex) => (
                <li key={stepIndex}>
                  {step.action}
                  <p className="text-zinc-600">Expected: {step.expected_result}</p>
                </li>
              ))}
            </ol>
          </article>
        );
      })}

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
        {pending ? "Saving..." : "Save ticked drafts"}
      </button>
    </form>
  );
}