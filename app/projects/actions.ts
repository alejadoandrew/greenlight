"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

// What the form gets back when something goes wrong
export type ProjectState = { error?: string; name?: string; description?: string } | null;

export async function createProject(_prev: ProjectState, formData: FormData): Promise<ProjectState> {
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();

  if (!name || name.length > 100) {
    return { error: "Enter a project name of 1 to 100 characters.", name, description };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("projects")
    .insert({ name, description: description || null });

  if (error) {
    console.error("createProject failed:", error.message);
    return { error: "The project could not be saved. Please try again.", name, description };
  }

  revalidatePath("/projects");
  return null;
}