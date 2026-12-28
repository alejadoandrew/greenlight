import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function TestRunList({ projectId }: { projectId: string }) {
  const supabase = await createClient();
  const { data: testRuns, error } = await supabase
    .from("test_runs")
    .select("id, name, build_version, environment, status, test_results(count)")
    .eq("project_id", projectId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Loading test runs failed:", error.message);
    return <p role="alert">The test runs could not be loaded.</p>;
  }

  if (testRuns.length === 0) {
    return <p className="text-zinc-600">No test runs yet.</p>;
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-zinc-200 bg-white">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-zinc-200 text-zinc-600">
          <tr>
            <th className="p-3">Name</th>
            <th className="p-3">Build</th>
            <th className="p-3">Environment</th>
            <th className="p-3">Test cases</th>
            <th className="p-3">Status</th>
          </tr>
        </thead>
        <tbody>
          {testRuns.map((testRun) => (
            <tr key={testRun.id} className="border-b border-zinc-100 last:border-0">
                            <td className="p-3">
                < Link
                  href={`/projects/${projectId}/test-runs/${testRun.id}`}
                  className="text-green-800 underline"
                >
                  {testRun.name}
                </Link>
              </td>
              <td className="p-3">{testRun.build_version ?? "-"}</td>
              <td className="p-3">{testRun.environment ?? "-"}</td>
              <td className="p-3">{testRun.test_results[0].count}</td>
              <td className="p-3">{testRun.status.replace("_", " ")}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}