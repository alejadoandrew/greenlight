import Link from "next/link";
import Badge from "@/app/badge";
import { createClient } from "@/lib/supabase/server";

// Each run belongs to exactly one project and has many results
type LatestRun = {
  id: string;
  name: string;
  status: string;
  projects: { id: string; name: string };
  test_results: { status: string }[];
};

// The four counts shown for each run, in this order
const RESULTS = [
  { status: "passed", label: "Passed" },
  { status: "failed", label: "Failed" },
  { status: "blocked", label: "Blocked" },
  { status: "not_executed", label: "Not executed" },
];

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
    <>
      {/* Phones: one card for each run */}
      <ul className="space-y-3 md:hidden">
        {runs.map((run) => (
          <li key={run.id} className="rounded-xl border border-zinc-200 bg-white p-4">
            <div className="flex items-start justify-between gap-3">
              < Link
                href={`/projects/${run.projects.id}/test-runs/${run.id}`}
                className="min-w-0 font-medium break-words text-green-800 underline"
              >
                {run.name}
              </Link>
              <Badge value={run.status} />
            </div>
            <p className="mt-1 text-sm text-zinc-600">{run.projects.name}</p>

            <dl className="mt-3 flex justify-between gap-2 border-t border-zinc-200 pt-3">
              {RESULTS.map((result) => (
                <div key={result.status}>
                  <dt className="text-xs text-zinc-600">{result.label}</dt>
                  <dd className="text-lg font-semibold">{countResults(run, result.status)}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>

      {/* Computers: one table row for each run */}
      <div className="hidden overflow-x-auto rounded-xl border border-zinc-200 bg-white md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-zinc-200 text-zinc-600">
            <tr>
              <th className="px-4 py-3 font-medium">Test run</th>
              <th className="px-4 py-3 font-medium">Project</th>
              <th className="px-4 py-3 font-medium">Status</th>
              {RESULTS.map((result) => (
                <th key={result.status} className="px-4 py-3 font-medium">
                  {result.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {runs.map((run) => (
              <tr key={run.id} className="border-b border-zinc-200 last:border-0">
                <td className="px-4 py-3">
                  < Link
                    href={`/projects/${run.projects.id}/test-runs/${run.id}`}
                    className="font-medium text-green-800 underline"
                  >
                    {run.name}
                  </Link>
                </td>
                <td className="px-4 py-3">{run.projects.name}</td>
                <td className="px-4 py-3">
                  <Badge value={run.status} />
                </td>
                {RESULTS.map((result) => (
                  <td key={result.status} className="px-4 py-3">
                    {countResults(run, result.status)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}