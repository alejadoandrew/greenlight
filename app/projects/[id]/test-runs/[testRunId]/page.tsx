import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import Badge from "@/app/badge";
import { createClient } from "@/lib/supabase/server";
import TestResultList from "./test-result-list";
import CompleteRunForm from "./complete-run-form";

type TestRunPageProps = { params: Promise<{ id: string; testRunId: string }> };

async function TestRunDetails({ params }: TestRunPageProps) {
  // Wait for a real visitor, because access depends on who is logged in
  await connection();
  const { id, testRunId } = await params;

  const supabase = await createClient();
  const { data: testRun, error } = await supabase
    .from("test_runs")
    .select("name, build_version, environment, status")
    .eq("id", testRunId)
    .eq("project_id", id)
    .maybeSingle();

  if (error) {
    console.error("Loading test run failed:", error.message);
    return <p role="alert">This test run could not be loaded.</p>;
  }

  if (!testRun) {
    return <p role="alert">Test run not found.</p>;
  }

  return (
    <>
      <div>
        < Link href={`/projects/${id}?tab=runs`} className="text-sm text-green-800 underline">
          Back to test runs
        </Link>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
          <h1 className="min-w-0 text-2xl font-semibold break-words">{testRun.name}</h1>
          <Badge value={testRun.status} />
        </div>
        <p className="mt-1 text-sm text-zinc-600">
          Build: {testRun.build_version ?? "-"} | Environment: {testRun.environment ?? "-"}
        </p>
      </div>

      <h2 className="text-xl font-semibold">Test cases in this run</h2>
      <Suspense fallback={<p>Loading test cases...</p>}>
        <TestResultList
          projectId={id}
          testRunId={testRunId}
          isCompleted={testRun.status === "completed"}
        />
      </Suspense>

      {testRun.status === "in_progress" && <CompleteRunForm projectId={id} testRunId={testRunId} />}
    </>
  );
}

export default function TestRunPage({ params }: TestRunPageProps) {
  return (
    <main className="mx-auto w-full max-w-7xl flex-1 space-y-4 px-4 py-6 text-zinc-900 sm:px-6">
      <Suspense fallback={<p>Loading test run...</p>}>
        <TestRunDetails params={params} />
      </Suspense>
    </main>
  );
}