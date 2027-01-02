"use client";

import { useActionState, useState } from "react";
import { removeMember } from "./actions";

type RemoveMemberFormProps = { projectId: string; userId: string };

// The first click only asks. The second click removes the person.
export default function RemoveMemberForm({ projectId, userId }: RemoveMemberFormProps) {
  const [isAsking, setIsAsking] = useState(false);
  const [state, formAction, pending] = useActionState(
    removeMember.bind(null, projectId, userId),
    null,
  );

  return (
    <form action={formAction} className="space-y-2">
      {isAsking ? (
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={pending}
            className="h-11 rounded-lg bg-red-700 px-4 font-medium text-white hover:bg-red-800 disabled:opacity-60"
          >
            {pending ? "Removing..." : "Yes, remove"}
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => setIsAsking(false)}
            className="h-11 rounded-lg border border-zinc-300 bg-white px-4 font-medium hover:bg-zinc-50"
          >
            Cancel
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setIsAsking(true)}
          className="h-11 rounded-lg border border-red-700 bg-white px-4 font-medium text-red-700 hover:bg-red-50"
        >
          Remove
        </button>
      )}

      {state?.error && (
        <p role="alert" className="text-sm text-red-700">
          {state.error}
        </p>
      )}
    </form>
  );
}