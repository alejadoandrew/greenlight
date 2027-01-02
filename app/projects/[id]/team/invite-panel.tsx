import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import InviteLink from "./invite-link";
import NewInviteForm from "./new-invite-form";

// Only shown to leads
export default async function InvitePanel({ projectId }: { projectId: string }) {
  // Build links for the address the lead is using: localhost or the live site
  const requestHeaders = await headers();
  const protocol = requestHeaders.get("x-forwarded-proto") ?? "http";
  const site = `${protocol}://${requestHeaders.get("host")}`;

  const supabase = await createClient();
  const { data: invites, error } = await supabase
    .from("project_invites")
    .select("id, role, expires_at")
    .eq("project_id", projectId)
    .is("used_at", null)
    .gt("expires_at", new Date().toISOString())
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Loading invites failed:", error.message);
  }

  return (
    <section className="max-w-2xl space-y-4 rounded-xl border border-zinc-200 bg-white p-4">
      <div>
        <h2 className="text-lg font-semibold">Invite a teammate</h2>
        <p className="mt-1 text-sm text-zinc-600">
          Create a link and send it to one person. Anyone who has the link can use it, so send it
          privately.
        </p>
      </div>

      <NewInviteForm projectId={projectId} />

      {error && <p role="alert">The open links could not be loaded.</p>}

      {invites && invites.length > 0 && (
        <ul className="space-y-3">
          {invites.map((invite) => (
            <InviteLink
              key={invite.id}
              projectId={projectId}
              inviteId={invite.id}
              url={`${site}/invite/${invite.id}`}
              role={invite.role}
              lastDay={new Date(invite.expires_at).toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
              })}
            />
          ))}
        </ul>
      )}
    </section>
  );
}