"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PRIORITIES } from "../../options";
import { SEVERITIES } from "../options";

// What the form gets back when something goes wrong
export type DefectState = {
  error: string;
  title: string;
  stepsToReproduce: string;
  expectedResult: string;
  actualResult: string;
  severity: string;
  priority: string;
} | null;

export async function createDefect(
  projectId: string,
  testRunId: string,
  testResultId: string,
  _prev: DefectState,
  formData: FormData,
): Promise<DefectState> {
  const title = String(formData.get("title") ?? "").trim();
  const stepsToReproduce = String(formData.get("steps_to_reproduce") ?? "").trim();
  const expectedResult = String(formData.get("expected_result") ?? "").trim();
  const actualResult = String(formData.get("actual_result") ?? "").trim();
  const severity = String(formData.get("severity") ?? "");
  const priority = String(formData.get("priority") ?? "");
  const values = { title, stepsToReproduce, expectedResult, actualResult, severity, priority };

  if (!title || title.length > 200) {
    return { error: "Enter a title of 1 to 200 characters.", ...values };
  }

  if (!actualResult) {
    return { error: "Describe what actually happened.", ...values };
  }

  if (!SEVERITIES.includes(severity) || !PRIORITIES.includes(priority)) {
    return { error: "Choose a severity and a priority from the lists.", ...values };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("defects").insert({
    project_id: projectId,
    test_result_id: testResultId,
    title,
    steps_to_reproduce: stepsToReproduce || null,
    expected_result: expectedResult || null,
    actual_result: actualResult,
    severity,
    priority,
  });

  if (error) {
    console.error("createDefect failed:", error.message);
    return { error: "The defect could not be saved. Please try again.", ...values };
  }

  revalidatePath(`/projects/${projectId}`);
  revalidatePath(`/projects/${projectId}/test-runs/${testRunId}`);
  redirect(`/projects/${projectId}/test-runs/${testRunId}`);
}