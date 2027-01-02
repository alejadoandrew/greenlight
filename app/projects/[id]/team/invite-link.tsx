"use client";

import { useActionState, useState } from "react";
import { cancelInvite } from "./actions";

type InviteLinkProps = {
  projectId: string;
  inviteId: string;
  url: string;
  role: string;
  lastDay: string;
};

export default function InviteLink({ projectId, inviteId, url, role, lastDay }: InviteLinkProps) {
  const [copyText, setCopyText] = useState("Copy link");
  const [state, formAction, pending] = useActionState(
    cancelInvite.bind(null, projectId, inviteId),
    null,
  );

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopyText("Copied");
    } catch {
      // Some browsers block copying, so the person can copy the link by hand
      setCopyText("Select the link and copy it");
    }
  }

  return (
    <li className="space-y-3 rounded-lg border border-zinc-200 p-3">
      <p className="text-sm text-zinc-600">
        Joins as <strong className="text-zinc-900">{role}</strong>. Works once, until {lastDay}.
      </p>
      < input
        readOnly
        value={url}
        aria-label={`Invite link for a ${role}`}
        onFocus={(event) => event.target.select()}
        className="w-full rounded-lg border border-zinc-400 bg-zinc-50 px-3 py-2.5 font-mono text-sm text-zinc-900"
      />
      <form action={formAction} className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={copyLink}
          className="h-11 rounded-lg border border-green-700 bg-white px-4 font-medium text-green-800 hover:bg-green-50"
        >
          {copyText}
        </button>
        <button
          type="submit"
          disabled={pending}
          className="h-11 rounded-lg border border-zinc-300 bg-white px-4 font-medium hover:bg-zinc-50 disabled:opacity-60"
        >
          {pending ? "Cancelling..." : "Cancel link"}
        </button>
      </form>

      {state?.error && (
        <p role="alert" className="text-sm text-red-700">
          {state.error}
        </p>
      )}
    </li>
  );
}