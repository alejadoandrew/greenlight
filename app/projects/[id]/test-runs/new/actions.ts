"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// What the form gets back when something goes wrong
export type TestRunState = {
  error: string;
  name: string;
  buildVersion: string;
  environment: string;
  testCaseIds: string[];
} | null;

export async function createTestRun(
  projectId: string,
  _prev: TestRunState,
  formData: FormData,
): Promise<TestRunState> {
  const name = String(formData.get("name") ?? "").trim();
  const buildVersion = String(formData.get("build_version") ?? "").trim();
  const environment = String(formData.get("environment") ?? "").trim();
  const testCaseIds = formData.getAll("test_case_ids").map(String);
  const values = { name, buildVersion, environment, testCaseIds };

  if (!name || name.length > 100) {
    return { error: "Enter a name of 1 to 100 characters.", ...values };
  }

  if (testCaseIds.length === 0) {
    return { error: "Pick at least one test case.", ...values };
  }

  const supabase = await createClient();
    const { data: testRunId, error } = await supabase.rpc("create_test_run", {
    p_project_id: projectId,
    p_name: name,
    p_build_version: buildVersion || null,
    p_environment: environment || null,
    p_test_case_ids: testCaseIds,
  });

  if (error) {
    console.error("createTestRun failed:", error.message);
    return { error: "The test run could not be saved. Please try again.", ...values };
  }

  revalidatePath(`/projects/${projectId}`);
redirect(`/projects/${projectId}/test-runs/${testRunId}`);
}