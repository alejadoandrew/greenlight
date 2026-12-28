"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { PRIORITIES, TEST_TYPES } from "./options";

// What the form gets back when something goes wrong
export type TestCaseState = {
  error: string;
  title: string;
  description: string;
  preconditions: string;
  priority: string;
  testType: string;
} | null;

export async function createTestCase(
  projectId: string,
  _prev: TestCaseState,
  formData: FormData,
): Promise<TestCaseState> {
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const preconditions = String(formData.get("preconditions") ?? "").trim();
  const priority = String(formData.get("priority") ?? "");
  const testType = String(formData.get("test_type") ?? "");
  const values = { title, description, preconditions, priority, testType };

  if (!title || title.length > 200) {
    return { error: "Enter a title of 1 to 200 characters.", ...values };
  }

  if (!PRIORITIES.includes(priority) || !TEST_TYPES.includes(testType)) {
    return { error: "Choose a priority and a type from the lists.", ...values };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("test_cases").insert({
    project_id: projectId,
    title,
    description: description || null,
    preconditions: preconditions || null,
    priority,
    test_type: testType,
  });

  if (error) {
    console.error("createTestCase failed:", error.message);
    return { error: "The test case could not be saved. Please try again.", ...values };
  }

  revalidatePath(`/projects/${projectId}`);
  return null;
}