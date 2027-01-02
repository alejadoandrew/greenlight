"use client";

import { useSearchParams } from "next/navigation";

// Shown when someone opened an invite link before logging in
export default function InviteNote() {
  const next = useSearchParams().get("next");

  if (!next) {
    return null;
  }

  return (
    <>
      <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-900">
        You have been invited to a project. Log in or create an account to join it.
      </p>
      {/* Tells the login which page to open afterwards */}
      < input type="hidden" name="next" value={next} />
    </>
  );
}