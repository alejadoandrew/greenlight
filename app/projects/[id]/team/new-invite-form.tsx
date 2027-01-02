"use client";

import { useActionState } from "react";
import { createInvite } from "./actions";
import { ROLES } from "./options";

export default function NewInviteForm({ projectId }: { projectId: string }) {
  const [state, formAction, pending] = useActionState(createInvite.bind(null, projectId), null);

  return (
    <form action={formAction} className="space-y-2">
      <div className="flex flex-wrap items-end gap-3">
        <label className="block text-sm font-medium">
          Role of the new teammate
          < select
            name="role"
            defaultValue="tester"
            className="mt-1 block h-11 rounded-lg border border-zinc-400 bg-white px-2 text-base text-zinc-900"
          >
            {ROLES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
        <button
          type="submit"
          disabled={pending}
          className="h-11 rounded-lg bg-green-700 px-4 font-medium text-white hover:bg-green-800 disabled:opacity-60"
        >
          {pending ? "Creating..." : "Create invite link"}
        </button>
      </div>

      {state?.error && (
        <p role="alert" className="text-sm text-red-700">
          {state.error}
        </p>
      )}
    </form>
  );
}