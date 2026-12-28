import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

// Each result belongs to exactly one test case
type TestResult = {
  id: string;
  status: string;
  test_cases: { id: string; ref_no: number; title: string; priority: string };
};

type TestResultListProps = { projectId: string; testRunId: string };

export default async function TestResultList({ projectId, testRunId }: TestResultListProps) {
  const supabase = await createClient();
  const { data: results, error } = await supabase
    .from("test_results")
    .select("id, status, test_cases(id, ref_no, title, priority)")
    .eq("test_run_id", testRunId)
    .order("test_cases(ref_no)", { ascending: true })
    .overrideTypes<TestResult[], { merge: false }>();

  if (error) {
    console.error("Loading test results failed:", error.message);
    return <p role="alert">The test cases in this run could not be loaded.</p>;
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-zinc-200 bg-white">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-zinc-200 text-zinc-600">
          <tr>
            <th className="p-3">ID</th>
            <th className="p-3">Title</th>
            <th className="p-3">Priority</th>
            <th className="p-3">Result</th>
          </tr>
        </thead>
        <tbody>
          {results.map((result) => (
            <tr key={result.id} className="border-b border-zinc-100 last:border-0">
              <td className="whitespace-nowrap p-3 font-mono">TC-{result.test_cases.ref_no}</td>
              <td className="p-3">
                < Link
                  href={`/projects/${projectId}/test-cases/${result.test_cases.id}`}
                  className="text-green-800 underline"
                >
                  {result.test_cases.title}
                </Link>
              </td>
              <td className="p-3">{result.test_cases.priority}</td>
              <td className="p-3">{result.status.replace("_", " ")}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}