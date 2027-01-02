"use client";

import { useActionState, useState } from "react";

type ConfirmDeleteFormProps = {
  label: string;
  action: () => Promise<{ error: string } | null>;
};

// The first click only asks. The second click deletes.
export default function ConfirmDeleteForm({ label, action }: ConfirmDeleteFormProps) {
  const [isAsking, setIsAsking] = useState(false);
  const [state, formAction, pending] = useActionState(action, null);

  return (
    <form action={formAction} className="space-y-3">
      {isAsking ? (
        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            disabled={pending}
            className="h-11 rounded-lg bg-red-700 px-4 font-medium text-white hover:bg-red-800 disabled:opacity-60"
          >
            {pending ? "Deleting..." : "Yes, delete it"}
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
          {label}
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