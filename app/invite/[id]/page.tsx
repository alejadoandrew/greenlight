import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import JoinForm from "./join-form";

type InvitePageProps = { params: Promise<{ id: string }> };
type Invite = { project_name: string; role: string; invited_by: string };

async function InviteDetails({ params }: InvitePageProps) {
  // Wait for a real visitor, because an invitation can only be used once
  await connection();
  const { id } = await params;

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const { data: invite, error } = await supabase
    .rpc("get_invite", { p_invite_id: id })
    .maybeSingle<Invite>();

  if (error) {
    console.error("Loading the invite failed:", error.message);
  }

  // Used, cancelled, too old, or never existed. The page does not say which one.
  if (!invite) {
    return (
      <>
        <h1 className="text-2xl font-semibold">This invite link does not work</h1>
        <p className="text-zinc-600">
          It may have been used already, cancelled, or be more than 7 days old. Ask the project lead
          for a new link.
        </p>
      </>
    );
  }

  return (
    <>
      <h1 className="text-2xl font-semibold break-words">Join {invite.project_name}</h1>
      <p className="text-zinc-600">
        {invite.invited_by || "A project lead"} invited you to this project as a{" "}
        <strong className="text-zinc-900">{invite.role}</strong>. Your teammates will see your name
        and email.
      </p>
      <p className="text-sm break-words text-zinc-600">You are logged in as {auth?.claims.email}.</p>
      <JoinForm inviteId={id} />
    </>
  );
}

export default function InvitePage({ params }: InvitePageProps) {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-10 text-zinc-900">
      <div className="w-full max-w-sm space-y-4 rounded-xl border border-zinc-200 bg-white p-6">
        <Suspense fallback={<p>Loading the invitation...</p>}>
          <InviteDetails params={params} />
        </Suspense>
      </div>
    </main>
  );
}