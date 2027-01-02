"use client";

import { useActionState } from "react";
import { changeRole } from "./actions";
import { ROLES } from "./options";

type RoleFormProps = { projectId: string; userId: string; name: string; role: string };

export default function RoleForm({ projectId, userId, name, role }: RoleFormProps) {
  const [state, formAction, pending] = useActionState(
    changeRole.bind(null, projectId, userId),
    null,
  );

  return (
    <form action={formAction} className="space-y-2">
      <div className="flex gap-2">
        < select
          name="role"
          aria-label={`Role of ${name}`}
          defaultValue={role}
          className="h-11 rounded-lg border border-zinc-400 bg-white px-2 text-base text-zinc-900"
        >
          {ROLES.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={pending}
          className="h-11 rounded-lg border border-zinc-300 bg-white px-4 font-medium hover:bg-zinc-50 disabled:opacity-60"
        >
          {pending ? "Saving..." : "Save role"}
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