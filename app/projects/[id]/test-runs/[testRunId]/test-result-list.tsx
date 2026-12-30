import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import TestResultForm from "./test-result-form";

// Each result belongs to exactly one test case
type TestResult = {
  id: string;
  status: string;
  actual_result: string | null;
  test_cases: { id: string; ref_no: number; title: string; priority: string };
  profiles: { full_name: string } | null;
  defects: { id: string; ref_no: number }[];
};

type TestResultListProps = { projectId: string; testRunId: string; isCompleted: boolean };

export default async function TestResultList({
  projectId,
  testRunId,
  isCompleted,
}: TestResultListProps) {
  const supabase = await createClient();
  const { data: results, error } = await supabase
    .from("test_results")
    .select("id, status, actual_result, test_cases(id, ref_no, title, priority), profiles(full_name), defects(id, ref_no)")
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
            <th className="p-3">Tested by</th>
            <th className="p-3">Defects</th>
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
              <td className="p-3">
                {isCompleted ? (
                  <>
                    <p>{result.status.replace("_", " ")}</p>
                    <p className="whitespace-pre-wrap text-zinc-600">{result.actual_result}</p>
                  </>
                ) : (
                  <TestResultForm
                    projectId={projectId}
                    testRunId={testRunId}
                    resultId={result.id}
                    status={result.status}
                    actualResult={result.actual_result}
                  />
                )}
              </td>
              <td className="p-3">{result.profiles?.full_name ?? "-"}</td>
              <td className="p-3">
                {result.defects.map((defect) => (
                  <p key={defect.id} className="whitespace-nowrap font-mono">
                    BUG-{defect.ref_no}
                  </p>
                ))}
                {result.status === "failed" && (
                  < Link
                    href={`/projects/${projectId}/defects/new?result=${result.id}`}
                    className="whitespace-nowrap text-green-800 underline"
                  >
                    Report defect
                  </Link>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}