import { createClient } from "@/lib/supabase/server";

export default async function TestStepList({ testCaseId }: { testCaseId: string }) {
  const supabase = await createClient();
  const { data: steps, error } = await supabase
    .from("test_steps")
    .select("id, step_order, action, expected_result")
    .eq("test_case_id", testCaseId)
    .order("step_order", { ascending: true });

  if (error) {
    console.error("Loading test steps failed:", error.message);
    return <p role="alert">The test steps could not be loaded.</p>;
  }

  if (steps.length === 0) {
    return <p className="text-zinc-600">No steps yet.</p>;
  }

  // Phones: action above expected result. Computers: side by side.
  return (
    <ol className="space-y-3">
      {steps.map((step) => (
        <li
          key={step.id}
          className="flex gap-3 rounded-xl border border-zinc-200 bg-white p-4 text-sm"
        >
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-zinc-100 font-medium">
            {step.step_order}
          </span>
          <dl className="grid min-w-0 flex-1 gap-3 break-words sm:grid-cols-2 sm:gap-6">
            <div>
              <dt className="text-zinc-600">Action</dt>
              <dd className="mt-1 text-base whitespace-pre-line">{step.action}</dd>
            </div>
            <div>
              <dt className="text-zinc-600">Expected result</dt>
              <dd className="mt-1 text-base whitespace-pre-line">{step.expected_result}</dd>
            </div>
          </dl>
        </li>
      ))}
    </ol>
  );
}