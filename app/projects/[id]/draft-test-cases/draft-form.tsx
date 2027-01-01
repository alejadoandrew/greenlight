"use client";

import { useActionState } from "react";
import SaveDraftsForm from "./save-drafts-form";
import { draftFromRequirement } from "./actions";

export default function DraftForm({ projectId }: { projectId: string }) {
  const [state, formAction, pending] = useActionState(draftFromRequirement, null);

  return (
    <>
      <form
        action={formAction}
        className="max-w-2xl space-y-4 rounded-xl border border-zinc-200 bg-white p-4"
      >
        <label className="block text-sm font-medium">
          Requirement
          <textarea
            name="requirement"
            defaultValue={state?.requirement}
            minLength={20}
            maxLength={4000}
            rows={8}
            required
            className="mt-1 w-full rounded-lg border border-zinc-400 bg-white px-3 py-2.5 text-base text-zinc-900"
          />
        </label>

        <p className="text-sm text-zinc-600">
          Use made-up requirements only. Google can read this text and use it to improve its
          products.
        </p>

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
          {pending ? "Drafting..." : "Draft test cases"}
        </button>

        {state && state.requestsLeft !== null && (
          <p className="text-sm text-zinc-600">AI requests left today: {state.requestsLeft}</p>
        )}
      </form>

      {state && state.drafts.length > 0 && (
        <SaveDraftsForm key={state.requestsLeft} projectId={projectId} drafts={state.drafts} />
      )}
    </>
  );
}