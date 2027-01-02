"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

// What the form gets back when something goes wrong
export type TestStepState = {
  error: string;
  action: string;
  expectedResult: string;
} | null;

export async function createTestStep(
  projectId: string,
  testCaseId: string,
  _prev: TestStepState,
  formData: FormData,
): Promise<TestStepState> {
  const action = String(formData.get("action") ?? "").trim();
  const expectedResult = String(formData.get("expected_result") ?? "").trim();
  const values = { action, expectedResult };

  if (!action || !expectedResult) {
    return { error: "Enter an action and an expected result.", ...values };
  }

  const supabase = await createClient();

  // Find the highest step number so far, so the new step goes last
  const { data: lastStep, error: lastStepError } = await supabase
    .from("test_steps")
    .select("step_order")
    .eq("test_case_id", testCaseId)
    .order("step_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (lastStepError) {
    console.error("Finding the last step failed:", lastStepError.message);
    return { error: "The step could not be saved. Please try again.", ...values };
  }

  const { error } = await supabase.from("test_steps").insert({
    test_case_id: testCaseId,
    step_order: (lastStep?.step_order ?? 0) + 1,
    action,
    expected_result: expectedResult,
  });

  if (error) {
    console.error("createTestStep failed:", error.message);
    return { error: "The step could not be saved. Please try again.", ...values };
  }

  revalidatePath(`/projects/${projectId}/test-cases/${testCaseId}`);
  return null;
}

export async function updateTestStep(
  projectId: string,
  testCaseId: string,
  stepId: string,
  _prev: TestStepState,
  formData: FormData,
): Promise<TestStepState> {
  const action = String(formData.get("action") ?? "").trim();
  const expectedResult = String(formData.get("expected_result") ?? "").trim();
  const values = { action, expectedResult };

  if (!action || !expectedResult) {
    return { error: "Enter an action and an expected result.", ...values };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("test_steps")
    .update({ action, expected_result: expectedResult })
    .eq("id", stepId)
    .eq("test_case_id", testCaseId)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("updateTestStep failed:", error.message);
    return { error: "The step could not be saved. Please try again.", ...values };
  }

  // No row came back, so the access rules blocked the change
  if (!data) {
    return { error: "You can't edit this step.", ...values };
  }

  revalidatePath(`/projects/${projectId}/test-cases/${testCaseId}`);
  return null;
}

// Steps are deleted for real. Test results don't point at steps, so none are lost.
export async function deleteTestStep(
  projectId: string,
  testCaseId: string,
  stepId: string,
): Promise<{ error: string } | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("test_steps")
    .delete()
    .eq("id", stepId)
    .eq("test_case_id", testCaseId)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("deleteTestStep failed:", error.message);
    return { error: "The step could not be deleted. Please try again." };
  }

  if (!data) {
    return { error: "You can't delete this step." };
  }

  revalidatePath(`/projects/${projectId}/test-cases/${testCaseId}`);
  return null;
}