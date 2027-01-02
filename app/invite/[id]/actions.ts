"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type JoinState = { error: string } | null;

export async function joinProject(inviteId: string): Promise<JoinState> {
  const supabase = await createClient();
  const { data: projectId, error } = await supabase.rpc("accept_invite", {
    p_invite_id: inviteId,
  });

  if (error) {
    console.error("joinProject failed:", error.message);
    return {
      error: error.message.includes("cannot join projects")
        ? "The demo account can't join projects. Log out, then open the link again and use your own account."
        : "You could not join the project. Please try again.",
    };
  }

  // The link was used, cancelled, or got too old while this page was open
  if (!projectId) {
    return { error: "This invite link no longer works. Ask the project lead for a new one." };
  }

  revalidatePath("/projects");
  revalidatePath("/dashboard");
  redirect(`/projects/${projectId}`);
}