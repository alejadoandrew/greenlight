"use client";

import { useActionState, useState } from "react";
import { archiveProject } from "./actions";

// The first click only asks. The second click deletes.
export default function DeleteProjectForm({ projectId }: { projectId: string }) {
  const [isAsking, setIsAsking] = useState(false);
  const [state, formAction, pending] = useActionState(archiveProject.bind(null, projectId), null);

  return (
    <form
      action={formAction}
      className="max-w-md space-y-3 rounded-xl border border-zinc-200 bg-white p-4"
    >
      <p className="text-sm text-zinc-600">
        The project disappears for everyone in it. Its test runs, results and defects are kept in
        the database.
      </p>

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
          Delete project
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