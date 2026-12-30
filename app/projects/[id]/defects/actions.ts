"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { DEFECT_STATUSES } from "./options";

export type MoveDefectState = { error: string } | null;

export async function moveDefect(
  projectId: string,
  defectId: string,
  _prev: MoveDefectState,
  formData: FormData,
): Promise<MoveDefectState> {
  const status = String(formData.get("status") ?? "");

  if (!DEFECT_STATUSES.includes(status)) {
    return { error: "Choose a status from the list." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("defects")
    .update({ status })
    .eq("id", defectId)
    .eq("project_id", projectId)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("moveDefect failed:", error.message);
    return { error: "The defect could not be moved. Please try again." };
  }

  // No row came back, so the access rules blocked the update
  if (!data) {
    return { error: "You can't move this defect." };
  }

  revalidatePath(`/projects/${projectId}`);
  revalidatePath(`/projects/${projectId}/defects`);
  return null;
}