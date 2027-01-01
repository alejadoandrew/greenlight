import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import NewDefectForm from "./new-defect-form";

type NewDefectPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ result?: string }>;
};

// Each result belongs to exactly one test case and one test run
type FailedResult = {
  actual_result: string | null;
  test_cases: {
    ref_no: number;
    title: string;
    test_steps: { step_order: number; action: string; expected_result: string }[];
  };
  test_runs: { id: string; name: string };
};

async function NewDefect({ params, searchParams }: NewDefectPageProps) {
  // Wait for a real visitor, because access depends on who is logged in
  await connection();
  const { id } = await params;
  const { result: testResultId } = await searchParams;

  if (!testResultId) {
    return <p role="alert">Open this page from a failed test result.</p>;
  }

  const supabase = await createClient();
  const { data: result, error } = await supabase
    .from("test_results")
    .select(
      "actual_result, test_cases(ref_no, title, test_steps(step_order, action, expected_result)), test_runs!inner(id, name)",
    )
    .eq("id", testResultId)
    .eq("status", "failed")
    .eq("test_runs.project_id", id)
    .order("step_order", { referencedTable: "test_cases.test_steps", ascending: true })
    .maybeSingle()
    .overrideTypes<FailedResult, { merge: false }>();

  if (error) {
    console.error("Loading failed result failed:", error.message);
    return <p role="alert">This test result could not be loaded.</p>;
  }

  if (!result) {
    return <p role="alert">Failed test result not found.</p>;
  }

  const testCase = result.test_cases;
  const testRun = result.test_runs;
  const steps = testCase.test_steps;

  return (
    <>
      < Link
        href={`/projects/${id}/test-runs/${testRun.id}`}
        className="text-sm text-green-800 underline"
      >
        Back to test run
      </Link>
      <h1 className="text-2xl font-semibold">Report a defect</h1>
      <p className="text-sm text-zinc-600">
        Found in: TC-{testCase.ref_no}: {testCase.title} | Test run: {testRun.name}
      </p>
      <NewDefectForm
        projectId={id}
        testRunId={testRun.id}
        testResultId={testResultId}
        stepsToReproduce={steps.map((step) => `${step.step_order}. ${step.action}`).join("\n")}
        expectedResult={steps.map((step) => `${step.step_order}. ${step.expected_result}`).join("\n")}
        actualResult={result.actual_result ?? ""}
      />
    </>
  );
}

export default function NewDefectPage(props: NewDefectPageProps) {
  return (
    <main className="mx-auto w-full max-w-7xl flex-1 space-y-4 px-4 py-6 text-zinc-900 sm:px-6">
      <Suspense fallback={<p>Loading test result...</p>}>
        <NewDefect {...props} />
      </Suspense>
    </main>
  );
}