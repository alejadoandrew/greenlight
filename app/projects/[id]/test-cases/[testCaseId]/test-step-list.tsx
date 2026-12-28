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

  return (
    <div className="overflow-x-auto rounded-lg border border-zinc-200 bg-white">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-zinc-200 text-zinc-600">
          <tr>
            <th className="p-3">Step</th>
            <th className="p-3">Action</th>
            <th className="p-3">Expected result</th>
          </tr>
        </thead>
        <tbody>
          {steps.map((step) => (
            <tr key={step.id} className="border-b border-zinc-100 align-top last:border-0">
              <td className="p-3 font-mono">{step.step_order}</td>
              <td className="whitespace-pre-line p-3">{step.action}</td>
              <td className="whitespace-pre-line p-3">{step.expected_result}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}