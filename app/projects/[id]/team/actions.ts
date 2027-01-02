"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ROLES } from "./options";

// What each form gets back when something goes wrong
export type TeamState = { error: string } | null;

// The database refuses to leave a project without a lead. Say that in plain words.
function explainError(message: string, fallback: string) {
  return message.includes("at least one lead")
    ? "A project needs at least one lead. Make someone else a lead first."
    : fallback;
}

export async function changeRole(
  projectId: string,
  userId: string,
  _prev: TeamState,
  formData: FormData,
): Promise<TeamState> {
  const role = String(formData.get("role") ?? "");

  if (!ROLES.includes(role)) {
    return { error: "Choose a role from the list." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("project_members")
    .update({ role })
    .eq("project_id", projectId)
    .eq("user_id", userId)
    .select("user_id")
    .maybeSingle();

  if (error) {
    console.error("changeRole failed:", error.message);
    return {
      error: explainError(error.message, "The role could not be changed. Please try again."),
    };
  }

  // No row came back, so the access rules blocked the change
  if (!data) {
    return { error: "You can't change roles in this project." };
  }

  revalidatePath(`/projects/${projectId}`);
  return null;
}

export async function removeMember(projectId: string, userId: string): Promise<TeamState> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const { data, error } = await supabase
    .from("project_members")
    .delete()
    .eq("project_id", projectId)
    .eq("user_id", userId)
    .select("user_id")
    .maybeSingle();

  if (error) {
    console.error("removeMember failed:", error.message);
    return {
      error: explainError(error.message, "This person could not be removed. Please try again."),
    };
  }

  if (!data) {
    return { error: "You can't remove people from this project." };
  }

  revalidatePath(`/projects/${projectId}`);

  // A lead who removed themselves can't see this project any more
  if (auth?.claims.sub === userId) {
    redirect("/projects");
  }

  return null;
}

export async function createInvite(
  projectId: string,
  _prev: TeamState,
  formData: FormData,
): Promise<TeamState> {
  const role = String(formData.get("role") ?? "");

  if (!ROLES.includes(role)) {
    return { error: "Choose a role from the list." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("project_invites").insert({ project_id: projectId, role });

  if (error) {
    console.error("createInvite failed:", error.message);
    return { error: "The link could not be created. Only a project lead can invite people." };
  }

  revalidatePath(`/projects/${projectId}`);
  return null;
}

export async function cancelInvite(projectId: string, inviteId: string): Promise<TeamState> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("project_invites")
    .delete()
    .eq("id", inviteId)
    .eq("project_id", projectId)
    .is("used_at", null);

  if (error) {
    console.error("cancelInvite failed:", error.message);
    return { error: "The link could not be cancelled. Please try again." };
  }

  revalidatePath(`/projects/${projectId}`);
  return null;
}