import { createClient } from "@/lib/supabase/server";
import TestStepItem from "./test-step-item";

type TestStepListProps = { projectId: string; testCaseId: string; canEdit: boolean };

export default async function TestStepList({ projectId, testCaseId, canEdit }: TestStepListProps) {
  const supabase = await createClient();
  const { data: steps, error } = await supabase
    .from("test_steps")
    .select("id, action, expected_result")
    .eq("test_case_id", testCaseId)
    .order("step_order", { ascending: true });

  if (error) {
    console.error("Loading test steps failed:", error.message);
    return <p role="alert">The test steps could not be loaded.</p>;
  }

  if (steps.length === 0) {
    return <p className="text-zinc-600">No steps yet.</p>;
  }

  // Count the steps here, so the numbers have no gap after a step is deleted
  return (
    <ol className="space-y-3">
      {steps.map((step, index) => (
        <li
          key={step.id}
          className="flex gap-3 rounded-xl border border-zinc-200 bg-white p-4 text-sm"
        >
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-zinc-100 font-medium">
            {index + 1}
          </span>
          <TestStepItem
            projectId={projectId}
            testCaseId={testCaseId}
            stepId={step.id}
            action={step.action}
            expectedResult={step.expected_result}
            canEdit={canEdit}
          />
        </li>
      ))}
    </ol>
  );
}