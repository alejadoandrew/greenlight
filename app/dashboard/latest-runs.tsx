import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

// Each run belongs to exactly one project and has many results
type LatestRun = {
  id: string;
  name: string;
  status: string;
  projects: { id: string; name: string };
  test_results: { status: string }[];
};

export default async function LatestRuns() {
  const supabase = await createClient();

  // The 5 newest runs, in projects that are not archived
  const { data: runs, error } = await supabase
    .from("test_runs")
    .select("id, name, status, projects!inner(id, name), test_results(status)")
    .is("projects.archived_at", null)
    .order("created_at", { ascending: false })
    .limit(5)
    .overrideTypes<LatestRun[], { merge: false }>();

  if (error) {
    console.error("Loading latest runs failed:", error.message);
    return <p role="alert">The latest test runs could not be loaded.</p>;
  }

  if (runs.length === 0) {
    return <p className="text-zinc-600">No test runs yet.</p>;
  }

  // Count how many results in one run have the given status
  function countResults(run: LatestRun, status: string) {
    return run.test_results.filter((result) => result.status === status).length;
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-zinc-200 bg-white">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-zinc-200 text-zinc-600">
          <tr>
            <th className="p-3">Test run</th>
            <th className="p-3">Project</th>
            <th className="p-3">Status</th>
            <th className="p-3">Passed</th>
            <th className="p-3">Failed</th>
            <th className="p-3">Blocked</th>
            <th className="p-3">Not executed</th>
          </tr>
        </thead>
        <tbody>
          {runs.map((run) => (
            <tr key={run.id} className="border-b border-zinc-100 last:border-0">
              <td className="p-3">
                < Link
                  href={`/projects/${run.projects.id}/test-runs/${run.id}`}
                  className="text-green-800 underline"
                >
                  {run.name}
                </Link>
              </td>
              <td className="p-3">{run.projects.name}</td>
              <td className="p-3">{run.status.replace("_", " ")}</td>
              <td className="p-3">{countResults(run, "passed")}</td>
              <td className="p-3">{countResults(run, "failed")}</td>
              <td className="p-3">{countResults(run, "blocked")}</td>
              <td className="p-3">{countResults(run, "not_executed")}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}