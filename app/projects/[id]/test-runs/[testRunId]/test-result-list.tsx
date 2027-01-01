import Link from "next/link";
import Badge from "@/app/badge";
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

// On computers, the heading and every test case share these six columns
const columns =
  "lg:grid-cols-[4rem_5rem_minmax(0,1fr)_minmax(0,2fr)_7rem_7rem] lg:gap-4";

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
    <div className="lg:rounded-xl lg:border lg:border-zinc-200 lg:bg-white">
      {/* Computers only: the column headings */}
      <div
        aria-hidden="true"
        className={`hidden border-b border-zinc-200 px-4 py-3 text-sm font-medium text-zinc-600 lg:grid ${columns}`}
      >
        <span>ID</span>
        <span>Priority</span>
        <span>Title</span>
        <span>Result</span>
        <span>Tested by</span>
        <span>Defects</span>
      </div>

      {/* Phones: each test case is a card. Computers: each one is a row. */}
      <ul className="space-y-3 lg:space-y-0">
        {results.map((result) => (
          <li
            key={result.id}
            className={`grid grid-cols-[1fr_auto] items-start gap-3 rounded-xl border border-zinc-200 bg-white p-4 text-sm lg:rounded-none lg:border-0 lg:border-b lg:bg-transparent lg:last:border-0 ${columns}`}
          >
            <p className="font-mono text-zinc-600">TC-{result.test_cases.ref_no}</p>
            <p>
              <Badge value={result.test_cases.priority} />
            </p>
            < Link
              href={`/projects/${projectId}/test-cases/${result.test_cases.id}`}
              className="col-span-2 text-base font-medium break-words text-green-800 underline lg:col-span-1 lg:text-sm"
            >
              {result.test_cases.title}
            </Link>

            <div className="col-span-2 lg:col-span-1">
              {isCompleted ? (
                <>
                  <Badge value={result.status} />
                  {result.actual_result && (
                    <p className="mt-2 break-words whitespace-pre-wrap text-zinc-600">
                      {result.actual_result}
                    </p>
                  )}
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
            </div>

            <p className="col-span-2 text-zinc-600 lg:col-span-1">
              <span className="lg:hidden">Tested by: </span>
              {result.profiles?.full_name ?? "-"}
            </p>

            <div className="col-span-2 flex flex-wrap gap-x-3 gap-y-1 empty:hidden lg:col-span-1">
              {result.defects.map((defect) => (
                <span key={defect.id} className="font-mono whitespace-nowrap">
                  BUG-{defect.ref_no}
                </span>
              ))}
              {result.status === "failed" && (
                < Link
                  href={`/projects/${projectId}/defects/new?result=${result.id}`}
                  className="font-medium whitespace-nowrap text-green-800 underline"
                >
                  Report defect
                </Link>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}