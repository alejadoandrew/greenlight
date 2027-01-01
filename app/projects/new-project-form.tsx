"use client";

import { useActionState } from "react";
import { createProject } from "./actions";

const inputStyle =
  "mt-1 w-full rounded-lg border border-zinc-400 bg-white px-3 py-2.5 text-base text-zinc-900";

export default function NewProjectForm() {
  const [state, formAction, pending] = useActionState(createProject, null);

  return (
    <form
      action={formAction}
      className="max-w-md space-y-4 rounded-xl border border-zinc-200 bg-white p-4"
    >
      <label className="block text-sm font-medium">
        Project name
        < input
          name="name"
          defaultValue={state?.name}
          maxLength={100}
          required
          className={inputStyle}
        />
      </label>

      <label className="block text-sm font-medium">
        Description (optional)
        <textarea
          name="description"
          defaultValue={state?.description}
          rows={3}
          className={inputStyle}
        />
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
        {pending ? "Creating..." : "Create project"}
      </button>
    </form>
  );
}