"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { EDITABLE_STATUSES, PRIORITIES, TEST_TYPES } from "../../../options";

// What the edit form gets back when something goes wrong
export type EditTestCaseState = {
  error: string;
  title: string;
  description: string;
  preconditions: string;
  priority: string;
  testType: string;
  status: string;
} | null;

export async function updateTestCase(
  projectId: string,
  testCaseId: string,
  _prev: EditTestCaseState,
  formData: FormData,
): Promise<EditTestCaseState> {
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const preconditions = String(formData.get("preconditions") ?? "").trim();
  const priority = String(formData.get("priority") ?? "");
  const testType = String(formData.get("test_type") ?? "");
  const status = String(formData.get("status") ?? "");
  const values = { title, description, preconditions, priority, testType, status };

  if (!title || title.length > 200) {
    return { error: "Enter a title of 1 to 200 characters.", ...values };
  }

  if (
    !PRIORITIES.includes(priority) ||
    !TEST_TYPES.includes(testType) ||
    !EDITABLE_STATUSES.includes(status)
  ) {
    return { error: "Choose a priority, a type and a status from the lists.", ...values };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("test_cases")
    .update({
      title,
      description: description || null,
      preconditions: preconditions || null,
      priority,
      test_type: testType,
      status,
    })
    .eq("id", testCaseId)
    .eq("project_id", projectId)
    .neq("status", "archived")
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("updateTestCase failed:", error.message);
    return { error: "The test case could not be saved. Please try again.", ...values };
  }

  // No row came back, so the access rules blocked the change
  if (!data) {
    return { error: "You can't edit this test case.", ...values };
  }

  revalidatePath(`/projects/${projectId}`);
  revalidatePath(`/projects/${projectId}/test-cases/${testCaseId}`);
  redirect(`/projects/${projectId}/test-cases/${testCaseId}`);
}

// "Delete" hides the test case. Past test runs still show it.
export async function archiveTestCase(
  projectId: string,
  testCaseId: string,
): Promise<{ error: string } | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("test_cases")
    .update({ status: "archived" })
    .eq("id", testCaseId)
    .eq("project_id", projectId)
    .neq("status", "archived")
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("archiveTestCase failed:", error.message);
    return { error: "The test case could not be deleted. Please try again." };
  }

  if (!data) {
    return { error: "You can't delete this test case." };
  }

  revalidatePath(`/projects/${projectId}`);
  revalidatePath(`/projects/${projectId}/test-cases/${testCaseId}`);
  redirect(`/projects/${projectId}?tab=cases`);
}