"use client";

import { useActionState } from "react";
import { joinProject } from "./actions";

export default function JoinForm({ inviteId }: { inviteId: string }) {
  const [state, formAction, pending] = useActionState(joinProject.bind(null, inviteId), null);

  return (
    <form action={formAction} className="space-y-3">
      <button
        type="submit"
        disabled={pending}
        className="h-11 w-full rounded-lg bg-green-700 px-4 font-medium text-white hover:bg-green-800 disabled:opacity-60"
      >
        {pending ? "Joining..." : "Join project"}
      </button>

      {state?.error && (
        <p role="alert" className="text-sm text-red-700">
          {state.error}
        </p>
      )}
    </form>
  );
}