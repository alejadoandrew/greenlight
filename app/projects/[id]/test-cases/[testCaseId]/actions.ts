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