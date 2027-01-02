"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// What the edit form gets back when something goes wrong
export type EditProjectState = { error: string; name: string; description: string } | null;

export async function updateProject(
  projectId: string,
  _prev: EditProjectState,
  formData: FormData,
): Promise<EditProjectState> {
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const values = { name, description };

  if (!name || name.length > 100) {
    return { error: "Enter a project name of 1 to 100 characters.", ...values };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("projects")
    .update({ name, description: description || null })
    .eq("id", projectId)
    .is("archived_at", null)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("updateProject failed:", error.message);
    return { error: "The project could not be saved. Please try again.", ...values };
  }

  // No row came back, so the access rules blocked the change
  if (!data) {
    return { error: "You can't edit this project.", ...values };
  }

  revalidatePath("/projects");
  revalidatePath(`/projects/${projectId}`);
  redirect(`/projects/${projectId}`);
}

export type DeleteProjectState = { error: string } | null;

// "Delete" hides the project. Its test runs, results and defects are kept.
export async function archiveProject(projectId: string): Promise<DeleteProjectState> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("projects")
    .update({ archived_at: new Date().toISOString() })
    .eq("id", projectId)
    .is("archived_at", null)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("archiveProject failed:", error.message);
    return { error: "The project could not be deleted. Please try again." };
  }

  if (!data) {
    return { error: "You can't delete this project." };
  }

  revalidatePath("/projects");
  revalidatePath("/dashboard");
  redirect("/projects");
}