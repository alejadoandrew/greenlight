"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { RESULT_STATUSES } from "./options";

// What the form gets back after saving
export type ResultState = {
  error: string | null;
  status: string;
  actualResult: string;
} | null;

export async function saveTestResult(
  projectId: string,
  testRunId: string,
  resultId: string,
  _prev: ResultState,
  formData: FormData,
): Promise<ResultState> {
  const status = String(formData.get("status") ?? "");
  const actualResult = String(formData.get("actual_result") ?? "").trim();
  const values = { status, actualResult };

  if (!RESULT_STATUSES.includes(status)) {
    return { error: "Pick a result from the list.", ...values };
  }

  if ((status === "failed" || status === "blocked") && !actualResult) {
    return { error: "Describe what happened.", ...values };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("test_results")
    .update({ status, actual_result: actualResult || null })
    .eq("id", resultId)
    .eq("test_run_id", testRunId)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("saveTestResult failed:", error.message);
    return { error: "The result could not be saved. Please try again.", ...values };
  }

  // No row came back, so the access rules blocked the update
  if (!data) {
    return { error: "You can't change this result.", ...values };
  }

  revalidatePath(`/projects/${projectId}/test-runs/${testRunId}`);
  return { error: null, ...values };
}


export type CompleteRunState = { error: string } | null;

export async function completeTestRun(
  projectId: string,
  testRunId: string,
): Promise<CompleteRunState> {
  const supabase = await createClient();

  // Every test case needs a result first
  const { count, error: countError } = await supabase
    .from("test_results")
    .select("id", { count: "exact", head: true })
    .eq("test_run_id", testRunId)
    .eq("status", "not_executed");

  if (countError || count === null) {
    console.error("Counting open results failed:", countError?.message);
    return { error: "The test run could not be completed. Please try again." };
  }

  if (count > 0) {
    return { error: `Test cases still without a saved result: ${count}` };
  }

  const { data, error } = await supabase
    .from("test_runs")
    .update({ status: "completed", completed_at: new Date().toISOString() })
    .eq("id", testRunId)
    .eq("project_id", projectId)
    .eq("status", "in_progress")
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("completeTestRun failed:", error.message);
    return { error: "The test run could not be completed. Please try again." };
  }

  if (!data) {
    return { error: "You can't complete this test run." };
  }

  revalidatePath(`/projects/${projectId}`);
  revalidatePath(`/projects/${projectId}/test-runs/${testRunId}`);
  return null;
}