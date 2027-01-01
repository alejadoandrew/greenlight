import Link from "next/link";
import Badge from "@/app/badge";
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
    <>
      {/* Phones: one card for each test run */}
      <ul className="space-y-3 md:hidden">
        {testRuns.map((testRun) => (
          <li key={testRun.id} className="rounded-xl border border-zinc-200 bg-white p-4">
            <div className="flex items-start justify-between gap-3">
              < Link
                href={`/projects/${projectId}/test-runs/${testRun.id}`}
                className="min-w-0 font-medium break-words text-green-800 underline"
              >
                {testRun.name}
              </Link>
              <Badge value={testRun.status} />
            </div>
            <div className="mt-2 text-sm text-zinc-600">
              <p>Build: {testRun.build_version ?? "-"}</p>
              <p>Environment: {testRun.environment ?? "-"}</p>
              <p>Test cases: {testRun.test_results[0].count}</p>
            </div>
          </li>
        ))}
      </ul>

      {/* Computers: one table row for each test run */}
      <div className="hidden overflow-x-auto rounded-xl border border-zinc-200 bg-white md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-zinc-200 text-zinc-600">
            <tr>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Build</th>
              <th className="px-4 py-3 font-medium">Environment</th>
              <th className="px-4 py-3 font-medium">Test cases</th>
              <th className="px-4 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {testRuns.map((testRun) => (
              <tr key={testRun.id} className="border-b border-zinc-200 last:border-0">
                <td className="px-4 py-3">
                  < Link
                    href={`/projects/${projectId}/test-runs/${testRun.id}`}
                    className="font-medium text-green-800 underline"
                  >
                    {testRun.name}
                  </Link>
                </td>
                <td className="px-4 py-3">{testRun.build_version ?? "-"}</td>
                <td className="px-4 py-3">{testRun.environment ?? "-"}</td>
                <td className="px-4 py-3">{testRun.test_results[0].count}</td>
                <td className="px-4 py-3">
                  <Badge value={testRun.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}